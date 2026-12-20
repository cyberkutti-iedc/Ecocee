import {
  PlaygroundApiError,
  type ApiErrorCode,
  type ApiErrorEnvelope,
  type CompileRequest,
  type CompileResponse,
  type ExecuteRequest,
  type ExecuteResponse,
  type HealthResponse,
  type InfoResponse,
  type PingResponse,
} from "./types";

const DEFAULT_API_URL = "https://kode-playground-api.onrender.com";

function normalizeBaseUrl(raw: string): string | null {
  const trimmed = raw.trim().replace(/\/+$/, "");
  if (!trimmed) return null;
  try {
    const parsed = new URL(trimmed);
    const isLocal = parsed.hostname === "localhost" || parsed.hostname === "127.0.0.1";
    if (parsed.protocol !== "https:" && !(isLocal && parsed.protocol === "http:")) {
      return null;
    }
    return parsed.origin + parsed.pathname.replace(/\/+$/, "");
  } catch {
    return null;
  }
}

export function getConfiguredBackends(): string[] {
  const multi = process.env.NEXT_PUBLIC_KODE_PLAYGROUND_API_URLS || "";
  const single = process.env.NEXT_PUBLIC_KODE_PLAYGROUND_API_URL || DEFAULT_API_URL;
  const seen = new Set<string>();

  for (const part of `${multi},${single}`.split(",")) {
    const normalized = normalizeBaseUrl(part);
    if (normalized) seen.add(normalized);
  }

  return seen.size > 0 ? Array.from(seen) : [DEFAULT_API_URL];
}

interface BackendHealth {
  lastLatencyMs: number;
  unhealthyUntil: number;
}

const backendHealth = new Map<string, BackendHealth>();
let roundRobinCursor = 0;

function orderedBackends(): string[] {
  const urls = getConfiguredBackends();
  if (urls.length <= 1) return urls;

  const now = Date.now();
  const healthy = urls.filter((url) => (backendHealth.get(url)?.unhealthyUntil ?? 0) <= now);
  const unhealthy = urls.filter((url) => (backendHealth.get(url)?.unhealthyUntil ?? 0) > now);

  // Round-robin rotation across healthy backends, favoring lower latency slightly
  const start = roundRobinCursor % Math.max(1, healthy.length);
  roundRobinCursor = (roundRobinCursor + 1) % 100000;

  const rotated = healthy.length > 0
    ? [...healthy.slice(start), ...healthy.slice(0, start)]
    : [];

  rotated.sort((a, b) => {
    const la = backendHealth.get(a)?.lastLatencyMs ?? 0;
    const lb = backendHealth.get(b)?.lastLatencyMs ?? 0;
    if (la === 0 || lb === 0) return 0;
    return Math.abs(la - lb) > 250 ? la - lb : 0;
  });

  return [...rotated, ...unhealthy];
}

function recordSuccess(url: string, latencyMs: number) {
  backendHealth.set(url, { lastLatencyMs: latencyMs, unhealthyUntil: 0 });
}

function recordFailure(url: string, cooldownMs = 15000) {
  const prev = backendHealth.get(url);
  backendHealth.set(url, {
    lastLatencyMs: prev?.lastLatencyMs ?? 9999,
    unhealthyUntil: Date.now() + cooldownMs,
  });
}

async function parseErrorResponse(res: Response, endpoint: string): Promise<PlaygroundApiError> {
  let code: ApiErrorCode = "INTERNAL_ERROR";
  let message = `Request failed with status ${res.status}.`;
  let retryAfterSecs: number | undefined;

  const headerRetry = res.headers.get("retry-after");
  if (headerRetry && /^\d+$/.test(headerRetry.trim())) {
    retryAfterSecs = Number.parseInt(headerRetry.trim(), 10);
  }

  try {
    const data = (await res.json()) as Partial<ApiErrorEnvelope>;
    if (data?.error) {
      code = data.error.code ?? code;
      message = data.error.message ?? message;
      if (typeof data.error.retry_after_secs === "number") {
        retryAfterSecs = data.error.retry_after_secs;
      }
    }
  } catch {
    if (res.status === 429) {
      code = "RATE_LIMITED";
      message = "Too many requests. Please wait before running again.";
    } else if (res.status === 503) {
      code = "SERVICE_BUSY";
      message = "Compiler service is currently busy handling other jobs.";
    } else if (res.status === 413) {
      code = "PAYLOAD_TOO_LARGE";
      message = "Payload exceeds the playground size limit.";
    } else if (res.status === 403) {
      code = "FORBIDDEN";
      message = "Origin was rejected by the playground API.";
    }
  }

  return new PlaygroundApiError({
    code,
    message,
    status: res.status,
    retryAfterSecs,
    endpoint,
  });
}

async function requestWithFailover<T>(
  path: string,
  init: RequestInit & { signal?: AbortSignal; timeoutMs?: number }
): Promise<{ data: T; endpoint: string; latencyMs: number }> {
  const candidates = orderedBackends();
  let lastError: PlaygroundApiError | null = null;

  for (let i = 0; i < candidates.length; i += 1) {
    const baseUrl = candidates[i];
    const url = `${baseUrl}${path}`;
    const hasNext = i < candidates.length - 1;

    const controller = new AbortController();
    const onExternalAbort = () => controller.abort();
    init.signal?.addEventListener("abort", onExternalAbort, { once: true });

    const timeoutId =
      typeof init.timeoutMs === "number"
        ? window.setTimeout(() => controller.abort("timeout"), init.timeoutMs)
        : undefined;

    const startedAt = performance.now();

    try {
      const res = await fetch(url, {
        ...init,
        signal: controller.signal,
        credentials: "omit",
        mode: "cors",
        headers: {
          ...(init.body ? { "Content-Type": "application/json" } : {}),
          ...(init.headers ?? {}),
        },
      });

      const latencyMs = Math.round(performance.now() - startedAt);

      if (res.ok) {
        recordSuccess(baseUrl, latencyMs);
        const data = (await res.json()) as T;
        return { data, endpoint: baseUrl, latencyMs };
      }

      const apiError = await parseErrorResponse(res, baseUrl);
      if (res.status === 503) {
        recordFailure(baseUrl, 8000);
        lastError = apiError;
        if (hasNext) continue;
      }

      throw apiError;
    } catch (err) {
      if (err instanceof PlaygroundApiError) {
        if (err.status === 503 && hasNext) {
          lastError = err;
          continue;
        }
        throw err;
      }

      if (init.signal?.aborted) {
        throw new PlaygroundApiError({
          code: "ABORTED",
          message: "Request canceled.",
          status: 0,
          endpoint: baseUrl,
        });
      }

      recordFailure(baseUrl, 15000);
      lastError = new PlaygroundApiError({
        code: "NETWORK_ERROR",
        message: "Unable to reach the Kode Playground backend. It may be waking up or blocked by CORS.",
        status: 0,
        endpoint: baseUrl,
      });

      if (hasNext) continue;
    } finally {
      if (timeoutId !== undefined) window.clearTimeout(timeoutId);
      init.signal?.removeEventListener("abort", onExternalAbort);
    }
  }

  throw (
    lastError ??
    new PlaygroundApiError({
      code: "NETWORK_ERROR",
      message: "No playground backends are currently reachable.",
      status: 0,
    })
  );
}

export const playgroundClient = {
  ping(signal?: AbortSignal) {
    return requestWithFailover<PingResponse>("/api/v1/ping", {
      method: "GET",
      signal,
      timeoutMs: 12000,
    });
  },

  health(signal?: AbortSignal) {
    return requestWithFailover<HealthResponse>("/api/v1/health", {
      method: "GET",
      signal,
      timeoutMs: 12000,
    });
  },

  info(signal?: AbortSignal) {
    return requestWithFailover<InfoResponse>("/api/v1/info", {
      method: "GET",
      signal,
      timeoutMs: 15000,
    });
  },

  compile(payload: CompileRequest, signal?: AbortSignal) {
    return requestWithFailover<CompileResponse>("/api/v1/compile", {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
      timeoutMs: 25000,
    });
  },

  execute(payload: ExecuteRequest, signal?: AbortSignal) {
    return requestWithFailover<ExecuteResponse>("/api/v1/execute", {
      method: "POST",
      body: JSON.stringify(payload),
      signal,
      timeoutMs: 30000,
    });
  },
};

export function jitteredBackoffMs(attempt: number, baseMs = 900, capMs = 6000): number {
  const exp = Math.min(capMs, baseMs * Math.pow(2, attempt));
  const jitter = Math.floor(Math.random() * 450);
  return Math.min(capMs, exp + jitter);
}

