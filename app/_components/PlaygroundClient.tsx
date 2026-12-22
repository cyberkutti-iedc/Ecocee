"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Figtree, JetBrains_Mono } from "next/font/google";
import {
  AlertCircle,
  Check,
  CheckCircle2,
  ChevronRight,
  Clock,
  Copy,
  Loader2,
  Play,
  RefreshCw,
  RotateCcw,
  Square,
  Terminal,
} from "lucide-react";

import { Alert, AlertDescription, AlertTitle } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  getConfiguredBackends,
  jitteredBackoffMs,
  playgroundClient,
} from "@/lib/kode-playground/client";
import { PLAYGROUND_EXAMPLES } from "@/lib/kode-playground/examples";
import {
  DEFAULT_PLAYGROUND_LIMITS,
  PlaygroundApiError,
  type CompileResult,
  type Diagnostic,
  type ExecutionResult,
  type InfoResponse,
  type OptLevel,
  type PlaygroundLimits,
} from "@/lib/kode-playground/types";
import {
  parseArgsLine,
  utf8ByteLength,
  validatePlaygroundInput,
} from "@/lib/kode-playground/validation";

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const STORAGE_KEY_SOURCE = "kode.playground.source.v1";
const STORAGE_KEY_OPT = "kode.playground.opt_level.v1";
const LIVE_CHECK_DEBOUNCE_MS = 450;
const MAX_CACHE_ENTRIES = 25;

type BackendStatus = "connecting" | "ready" | "busy" | "rate_limited" | "offline";
type ActiveAction = "run" | "check" | null;

interface CachedResult {
  compile: CompileResult;
  execution: ExecutionResult | null;
}

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

export function PlaygroundClient() {
  const defaultExample = PLAYGROUND_EXAMPLES[0];

  const [selectedExampleId, setSelectedExampleId] = useState<string>(defaultExample.id);
  const [source, setSource] = useState<string>(defaultExample.code);
  // Default to "debug" for faster compilation on Render Free tier
  const [optLevel, setOptLevel] = useState<OptLevel>("debug");
  const [argsRaw, setArgsRaw] = useState<string>("");
  const [stdin, setStdin] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("output");
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [backendStatus, setBackendStatus] = useState<BackendStatus>("connecting");
  const [backendInfo, setBackendInfo] = useState<InfoResponse | null>(null);
  const [pingLatencyMs, setPingLatencyMs] = useState<number | null>(null);
  const [backendCount] = useState<number>(() => getConfiguredBackends().length);

  const [runningAction, setRunningAction] = useState<ActiveAction>(null);
  const [elapsedMs, setElapsedMs] = useState<number>(0);
  const [liveChecking, setLiveChecking] = useState<boolean>(false);
  const [isCachedResult, setIsCachedResult] = useState<boolean>(false);

  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
  const [liveDiagnostics, setLiveDiagnostics] = useState<Diagnostic[]>([]);
  const [errorBanner, setErrorBanner] = useState<{
    title: string;
    message: string;
    code?: string;
    retryable?: boolean;
  } | null>(null);
  const [rateLimitSecs, setRateLimitSecs] = useState<number>(0);
  const [retryAttempt, setRetryAttempt] = useState<number>(0);
  const [autoRetrying, setAutoRetrying] = useState<boolean>(false);

  const editorRef = useRef<HTMLTextAreaElement | null>(null);
  const lineGutterRef = useRef<HTMLDivElement | null>(null);
  const abortRef = useRef<AbortController | null>(null);
  const liveCheckAbortRef = useRef<AbortController | null>(null);
  const retryTimerRef = useRef<number | null>(null);
  const lastModeRef = useRef<"run" | "check">("run");
  const infoFetchedRef = useRef<boolean>(false);
  const resultCacheRef = useRef<Map<string, CachedResult>>(new Map());

  const limits: PlaygroundLimits = useMemo(
    () => ({
      ...DEFAULT_PLAYGROUND_LIMITS,
      ...(backendInfo?.limits ?? {}),
    }),
    [backendInfo]
  );

  const sourceBytes = useMemo(() => utf8ByteLength(source), [source]);
  const parsedArgs = useMemo(() => parseArgsLine(argsRaw), [argsRaw]);
  const lineCount = useMemo(() => Math.max(1, source.split("\n").length), [source]);

  const diagnostics: Diagnostic[] =
    compileResult && compileResult.diagnostics.length > 0
      ? compileResult.diagnostics
      : liveDiagnostics;

  const diagnosticByLine = useMemo(() => {
    const map = new Map<number, "error" | "warning">();
    for (const d of diagnostics) {
      if (d.line && d.line > 0) {
        const prev = map.get(d.line);
        if (d.severity === "error" || !prev) {
          map.set(d.line, d.severity === "error" ? "error" : "warning");
        }
      }
    }
    return map;
  }, [diagnostics]);

  // Load persisted snippet from localStorage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_SOURCE);
      if (
        saved &&
        saved.trim().length > 0 &&
        utf8ByteLength(saved) <= DEFAULT_PLAYGROUND_LIMITS.max_source_bytes
      ) {
        setSource(saved);
        const match = PLAYGROUND_EXAMPLES.find((ex) => ex.code === saved);
        setSelectedExampleId(match ? match.id : "custom");
      }
      const savedOpt = window.localStorage.getItem(STORAGE_KEY_OPT);
      if (savedOpt === "default" || savedOpt === "debug" || savedOpt === "release") {
        setOptLevel(savedOpt);
      }
    } catch {
      // localStorage unavailable
    }
  }, []);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SOURCE, source);
    } catch {
      // ignore
    }
  }, [source]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_OPT, optLevel);
    } catch {
      // ignore
    }
  }, [optLevel]);

  // Fetch /api/v1/info in the background (or lazily when Options tab opens)
  const fetchInfo = useCallback(async (signal?: AbortSignal) => {
    if (infoFetchedRef.current) return;
    infoFetchedRef.current = true;
    try {
      const infoRes = await playgroundClient.info(signal);
      setBackendInfo(infoRes.data);
    } catch {
      infoFetchedRef.current = false;
    }
  }, []);

  // Split /ping (instant liveness badge) vs /info (background compiler metadata)
  useEffect(() => {
    const controller = new AbortController();
    setBackendStatus("connecting");

    playgroundClient
      .ping(controller.signal)
      .then((pingRes) => {
        setPingLatencyMs(pingRes.latencyMs);
        setBackendStatus("ready");
        void fetchInfo(controller.signal);
      })
      .catch((err) => {
        if (err instanceof PlaygroundApiError && err.code === "ABORTED") return;
        if (err instanceof PlaygroundApiError && err.code === "SERVICE_BUSY") {
          setBackendStatus("busy");
        } else if (err instanceof PlaygroundApiError && err.code === "RATE_LIMITED") {
          setBackendStatus("rate_limited");
          if (err.retryAfterSecs && err.retryAfterSecs > 0) {
            setRateLimitSecs(err.retryAfterSecs);
          }
        } else {
          setBackendStatus("offline");
        }
      });

    return () => controller.abort();
  }, [fetchInfo]);

  // Lazily fetch /info when opening Options tab if not yet loaded
  useEffect(() => {
    if (activeTab === "options" && !backendInfo) {
      void fetchInfo();
    }
  }, [activeTab, backendInfo, fetchInfo]);

  // Ticking elapsed ms counter while Run/Check is in progress
  useEffect(() => {
    if (!runningAction) {
      setElapsedMs(0);
      return;
    }
    const started = performance.now();
    const id = window.setInterval(() => {
      setElapsedMs(Math.round(performance.now() - started));
    }, 50);
    return () => window.clearInterval(id);
  }, [runningAction]);

  // Debounced live Check (check_only: true) 450ms after typing inactivity
  useEffect(() => {
    if (runningAction || rateLimitSecs > 0) return;

    const validation = validatePlaygroundInput(
      { source, optLevel, checkOnly: true },
      limits
    );
    if (!validation.ok) {
      setLiveDiagnostics([]);
      return;
    }

    const cacheKey = JSON.stringify({
      mode: "check",
      source,
      opt_level: optLevel,
      args: [],
      stdin: "",
    });
    const cached = resultCacheRef.current.get(cacheKey);
    if (cached) {
      setLiveDiagnostics(cached.compile.diagnostics);
      return;
    }

    const timer = window.setTimeout(() => {
      liveCheckAbortRef.current?.abort();
      const controller = new AbortController();
      liveCheckAbortRef.current = controller;
      setLiveChecking(true);

      playgroundClient
        .compile({ source, opt_level: optLevel, check_only: true }, controller.signal)
        .then(({ data }) => {
          setLiveDiagnostics(data.compile.diagnostics);
          if (resultCacheRef.current.size >= MAX_CACHE_ENTRIES) {
            const firstKey = resultCacheRef.current.keys().next().value;
            if (firstKey !== undefined) resultCacheRef.current.delete(firstKey);
          }
          resultCacheRef.current.set(cacheKey, {
            compile: data.compile,
            execution: null,
          });
        })
        .catch(() => {
          // Live background check failures stay silent so typing isn't interrupted
        })
        .finally(() => {
          if (liveCheckAbortRef.current === controller) {
            liveCheckAbortRef.current = null;
            setLiveChecking(false);
          }
        });
    }, LIVE_CHECK_DEBOUNCE_MS);

    return () => {
      window.clearTimeout(timer);
      liveCheckAbortRef.current?.abort();
    };
  }, [source, optLevel, limits, runningAction, rateLimitSecs]);

  // Cooldown countdown on HTTP 429 RATE_LIMITED
  useEffect(() => {
    if (rateLimitSecs <= 0) {
      if (backendStatus === "rate_limited") {
        setBackendStatus("ready");
      }
      return;
    }

    const id = window.setInterval(() => {
      setRateLimitSecs((prev) => Math.max(0, prev - 1));
    }, 1000);
    return () => window.clearInterval(id);
  }, [rateLimitSecs, backendStatus]);

  useEffect(() => {
    return () => {
      abortRef.current?.abort();
      liveCheckAbortRef.current?.abort();
      if (retryTimerRef.current !== null) window.clearTimeout(retryTimerRef.current);
    };
  }, []);

  const cancelInFlight = useCallback(() => {
    abortRef.current?.abort();
    abortRef.current = null;
    if (retryTimerRef.current !== null) {
      window.clearTimeout(retryTimerRef.current);
      retryTimerRef.current = null;
    }
    setAutoRetrying(false);
    setRunningAction(null);
  }, []);

  const storeInCache = (key: string, value: CachedResult) => {
    if (resultCacheRef.current.size >= MAX_CACHE_ENTRIES) {
      const firstKey = resultCacheRef.current.keys().next().value;
      if (firstKey !== undefined) resultCacheRef.current.delete(firstKey);
    }
    resultCacheRef.current.set(key, value);
  };

  const runRequest = useCallback(
    async (mode: "run" | "check", attempt = 0) => {
      if (rateLimitSecs > 0 || runningAction) return;

      lastModeRef.current = mode;
      const checkOnly = mode === "check";

      const validation = validatePlaygroundInput(
        { source, argsRaw, stdin, optLevel, checkOnly },
        limits
      );
      if (!validation.ok) {
        setErrorBanner({
          title: "Invalid input",
          message: validation.error ?? "Please check your code and options.",
          code: "INVALID_REQUEST",
        });
        return;
      }

      const cacheKey = JSON.stringify({
        mode,
        source,
        opt_level: optLevel,
        args: checkOnly ? [] : validation.args,
        stdin: checkOnly ? "" : stdin,
      });

      const cached = resultCacheRef.current.get(cacheKey);
      if (cached) {
        setErrorBanner(null);
        setHighlightedLine(null);
        setIsCachedResult(true);
        setCompileResult(cached.compile);
        setExecutionResult(cached.execution);
        setLiveDiagnostics(cached.compile.diagnostics);
        setActiveTab(
          !cached.compile.success && cached.compile.diagnostics.length > 0
            ? "diagnostics"
            : "output"
        );
        return;
      }

      liveCheckAbortRef.current?.abort();
      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;

      setRunningAction(mode);
      setIsCachedResult(false);
      setErrorBanner(null);
      setHighlightedLine(null);

      try {
        if (checkOnly) {
          const { data } = await playgroundClient.compile(
            { source, opt_level: optLevel, check_only: true },
            controller.signal
          );
          setBackendStatus("ready");
          setRetryAttempt(0);
          setCompileResult(data.compile);
          setExecutionResult(null);
          setLiveDiagnostics(data.compile.diagnostics);
          storeInCache(cacheKey, { compile: data.compile, execution: null });
          setActiveTab(data.compile.diagnostics.length > 0 ? "diagnostics" : "output");
        } else {
          const { data } = await playgroundClient.execute(
            {
              source,
              opt_level: optLevel,
              args: validation.args,
              stdin: stdin.length > 0 ? stdin : undefined,
            },
            controller.signal
          );
          setBackendStatus("ready");
          setRetryAttempt(0);
          setCompileResult(data.compile);
          setExecutionResult(data.execution);
          setLiveDiagnostics(data.compile.diagnostics);
          storeInCache(cacheKey, { compile: data.compile, execution: data.execution });
          setActiveTab(
            !data.compile.success && data.compile.diagnostics.length > 0
              ? "diagnostics"
              : "output"
          );
        }
      } catch (err) {
        if (err instanceof PlaygroundApiError && err.code === "ABORTED") {
          return;
        }

        if (err instanceof PlaygroundApiError) {
          if (err.code === "RATE_LIMITED") {
            const waitSecs = Math.max(1, err.retryAfterSecs ?? 10);
            setBackendStatus("rate_limited");
            setRateLimitSecs(waitSecs);
            setErrorBanner({
              title: "Rate limit reached",
              message: `${err.message} Retry unlocks in ${waitSecs}s.`,
              code: err.code,
            });
            return;
          }

          if (err.code === "SERVICE_BUSY") {
            setBackendStatus("busy");
            setRetryAttempt(attempt + 1);
            setErrorBanner({
              title: "Compiler busy",
              message: `${err.message} All ${limits.max_concurrent_jobs} concurrent slots are in use.`,
              code: err.code,
              retryable: true,
            });
            return;
          }

          if (err.code === "NETWORK_ERROR") {
            setBackendStatus("offline");
          }

          setErrorBanner({
            title: err.code === "FORBIDDEN" ? "Origin blocked" : "Request failed",
            message: err.message,
            code: err.code,
            retryable: err.code === "NETWORK_ERROR" || err.code === "COMPILER_UNAVAILABLE",
          });
        } else {
          setErrorBanner({
            title: "Unexpected error",
            message: "Something went wrong while contacting the compiler backend.",
            code: "INTERNAL_ERROR",
          });
        }
      } finally {
        if (abortRef.current === controller) {
          abortRef.current = null;
          setRunningAction(null);
        }
      }
    },
    [source, argsRaw, stdin, optLevel, limits, rateLimitSecs, runningAction, cancelInFlight]
  );

  const scheduleBusyRetry = useCallback(() => {
    const delay = jitteredBackoffMs(retryAttempt);
    setAutoRetrying(true);
    setErrorBanner({
      title: "Retrying with backoff",
      message: `Waiting ${(delay / 1000).toFixed(1)}s before retrying ${lastModeRef.current}...`,
      code: "SERVICE_BUSY",
    });

    retryTimerRef.current = window.setTimeout(() => {
      retryTimerRef.current = null;
      setAutoRetrying(false);
      void runRequest(lastModeRef.current, retryAttempt);
    }, delay);
  }, [retryAttempt, runRequest]);

  // Global Cmd/Ctrl + Enter shortcut
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (!runningAction && rateLimitSecs === 0) {
          void runRequest("run");
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [runRequest, runningAction, rateLimitSecs]);

  const handleSelectExample = (id: string) => {
    const ex = PLAYGROUND_EXAMPLES.find((item) => item.id === id);
    if (!ex) return;
    setSelectedExampleId(ex.id);
    setSource(ex.code);
    setArgsRaw("");
    setStdin("");
    setCompileResult(null);
    setExecutionResult(null);
    setLiveDiagnostics([]);
    setIsCachedResult(false);
    setErrorBanner(null);
    setHighlightedLine(null);
  };

  const handleEditorKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === "Tab") {
      e.preventDefault();
      const target = e.currentTarget;
      const start = target.selectionStart;
      const end = target.selectionEnd;
      const next = `${source.slice(0, start)}    ${source.slice(end)}`;
      setSource(next);
      setSelectedExampleId("custom");
      requestAnimationFrame(() => {
        target.selectionStart = start + 4;
        target.selectionEnd = start + 4;
      });
    }
  };

  const handleEditorScroll = () => {
    if (editorRef.current && lineGutterRef.current) {
      lineGutterRef.current.scrollTop = editorRef.current.scrollTop;
    }
  };

  const jumpToLine = (line: number | null, column: number | null) => {
    if (!line || line < 1 || !editorRef.current) return;
    const lines = source.split("\n");
    const clampedLine = Math.min(line, lines.length);
    let offset = 0;
    for (let i = 0; i < clampedLine - 1; i += 1) {
      offset += lines[i].length + 1;
    }
    const colOffset =
      column && column > 1 ? Math.min(column - 1, lines[clampedLine - 1].length) : 0;
    const pos = offset + colOffset;

    editorRef.current.focus();
    editorRef.current.setSelectionRange(pos, pos);
    editorRef.current.scrollTop = Math.max(0, (clampedLine - 3) * 24);
    setHighlightedLine(clampedLine);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      // clipboard unavailable
    }
  };

  const statusBadge = (() => {
    if (backendStatus === "ready") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#2FCB9F]/45 bg-[#2FCB9F]/10 font-mono text-[11px] text-[#0B5A44] dark:text-[#A9F2DD]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#2FCB9F]" aria-hidden="true" />
          <span>
            {backendInfo?.compiler_version ?? "kode 0.3.16"}
            {pingLatencyMs !== null ? ` · ${pingLatencyMs}ms` : ""}
          </span>
        </Badge>
      );
    }
    if (backendStatus === "connecting") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[rgba(30,10,51,0.14)] bg-[#EBDDFB]/60 font-mono text-[11px] text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B] dark:text-[#BBA6D4]"
        >
          <Loader2 className="h-3 w-3 animate-spin" />
          <span>Connecting…</span>
        </Badge>
      );
    }
    if (backendStatus === "busy") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#F5A623]/45 bg-[#F5A623]/10 font-mono text-[11px] text-[#6F4300] dark:text-[#FFE0A6]"
        >
          <Clock className="h-3 w-3" />
          <span>Busy</span>
        </Badge>
      );
    }
    if (backendStatus === "rate_limited") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#FF6F83]/45 bg-[#FF6F83]/10 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]"
        >
          <Clock className="h-3 w-3" />
          <span>{rateLimitSecs}s</span>
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="gap-1.5 border-[#FF6F83]/45 bg-[#FF6F83]/10 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]"
      >
        <AlertCircle className="h-3 w-3" />
        <span>Offline</span>
      </Badge>
    );
  })();

  const isDisabled = runningAction !== null || rateLimitSecs > 0 || autoRetrying;

  return (
    <div
      className={`${sans.className} flex min-h-screen flex-col bg-[#F4F0F7] text-[#1E0A33] dark:bg-[#12081F] dark:text-[#F4ECFC]`}
    >
      {/* Clean single top bar */}
      <header className="sticky top-0 z-40 border-b border-[rgba(30,10,51,0.12)] bg-white/95 backdrop-blur dark:border-[rgba(244,236,252,0.12)] dark:bg-[#190A2B]/95">
        <div className="mx-auto flex h-14 max-w-[1400px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/kode" className="flex items-center gap-2 focus-visible:outline-none">
              <Image
                src="/kode/logo.png"
                alt="Kode logo"
                width={28}
                height={28}
                className="h-7 w-7 rounded-[5px] object-contain"
                priority
                unoptimized
              />
              <span className="text-[15px] font-semibold tracking-tight">Kode</span>
            </Link>
            <span className="text-[rgba(30,10,51,0.25)] dark:text-[rgba(244,236,252,0.25)]">
              /
            </span>
            <h1 className="text-sm font-semibold text-[#7B2FBE] dark:text-[#C58BF2]">
              Playground
            </h1>
          </div>

          <nav aria-label="Playground navigation" className="flex items-center gap-4 text-sm">
            <Link
              href="/kode/guide"
              className="hidden text-[#5B4378] transition-colors hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-[#F4ECFC] sm:inline"
            >
              Docs
            </Link>
            <Link
              href="/kode/examples"
              className="hidden text-[#5B4378] transition-colors hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-[#F4ECFC] sm:inline"
            >
              Examples
            </Link>
            {statusBadge}
          </nav>
        </div>
      </header>

      {/* Main workspace */}
      <main className="mx-auto flex w-full max-w-[1400px] flex-1 flex-col gap-3 px-4 py-4 sm:px-6">
        {/* Minimal 1-row toolbar: 3 example pills + actions */}
        <div className="flex flex-wrap items-center justify-between gap-2.5">
          <div
            role="group"
            aria-label="Starter examples"
            className="inline-flex items-center gap-1 rounded-lg border border-[rgba(30,10,51,0.12)] bg-white p-1 dark:border-[rgba(244,236,252,0.14)] dark:bg-[#190A2B]"
          >
            {PLAYGROUND_EXAMPLES.map((ex) => {
              const active = selectedExampleId === ex.id;
              return (
                <button
                  key={ex.id}
                  type="button"
                  onClick={() => handleSelectExample(ex.id)}
                  className={`rounded-md px-3 py-1.5 text-xs font-semibold transition-colors ${
                    active
                      ? "bg-[#7B2FBE] text-white dark:bg-[#C58BF2] dark:text-[#12081F]"
                      : "text-[#5B4378] hover:bg-[#EBDDFB]/60 hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:bg-[#2B144A] dark:hover:text-[#F4ECFC]"
                  }`}
                >
                  {ex.label}
                </button>
              );
            })}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={handleCopyCode}
              className="h-9 px-2.5 text-[#5B4378] hover:bg-[#EBDDFB]/60 hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:bg-[#2B144A] dark:hover:text-[#F4ECFC]"
              aria-label="Copy code"
            >
              {copied ? (
                <Check className="mr-1.5 h-3.5 w-3.5 text-[#2FCB9F]" />
              ) : (
                <Copy className="mr-1.5 h-3.5 w-3.5" />
              )}
              {copied ? "Copied" : "Copy"}
            </Button>

            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => handleSelectExample(defaultExample.id)}
              className="h-9 px-2.5 text-[#5B4378] hover:bg-[#EBDDFB]/60 hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:bg-[#2B144A] dark:hover:text-[#F4ECFC]"
              aria-label="Reset code"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset
            </Button>

            {(runningAction || autoRetrying) && (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={cancelInFlight}
                className="h-9 border-[#FF6F83]/50 bg-[#FF6F83]/10 text-[#7A1023] hover:bg-[#FF6F83]/20 dark:text-[#FFC5CE]"
              >
                <Square className="mr-1.5 h-3.5 w-3.5" />
                Cancel
              </Button>
            )}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDisabled}
              onClick={() => void runRequest("check")}
              className="h-9 border-[rgba(30,10,51,0.18)] bg-white font-semibold text-[#1E0A33] hover:bg-[#EBDDFB]/50 dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] dark:text-[#F4ECFC] dark:hover:bg-[#2B144A]"
            >
              {runningAction === "check" ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <CheckCircle2 className="mr-1.5 h-3.5 w-3.5 text-[#7B2FBE] dark:text-[#C58BF2]" />
              )}
              Check
            </Button>

            <Button
              type="button"
              size="sm"
              disabled={isDisabled}
              onClick={() => void runRequest("run")}
              className="h-9 bg-[#7B2FBE] px-4 font-semibold text-white hover:bg-[#6623A1] dark:bg-[#C58BF2] dark:text-[#12081F] dark:hover:bg-[#D6A8F7]"
            >
              {runningAction === "run" ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="mr-1.5 h-3.5 w-3.5" />
              )}
              {rateLimitSecs > 0 ? `Wait ${rateLimitSecs}s` : "Run"}
            </Button>
          </div>
        </div>

        {errorBanner && (
          <Alert
            variant={
              errorBanner.code === "SERVICE_BUSY" || errorBanner.code === "RATE_LIMITED"
                ? "warning"
                : "destructive"
            }
          >
            <AlertCircle className="h-4 w-4" />
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div>
                <AlertTitle>{errorBanner.title}</AlertTitle>
                <AlertDescription>{errorBanner.message}</AlertDescription>
              </div>
              {errorBanner.retryable && !autoRetrying && (
                <Button
                  type="button"
                  size="sm"
                  variant="outline"
                  onClick={scheduleBusyRetry}
                  className="h-8 border-current bg-white/80 text-xs dark:bg-transparent"
                >
                  <RefreshCw className="mr-1.5 h-3 w-3" />
                  Retry
                </Button>
              )}
            </div>
          </Alert>
        )}

        {/* Split IDE Workspace */}
        <div className="grid flex-1 gap-3 lg:grid-cols-2">
          {/* Left: Editor */}
          <section
            aria-label="Kode source editor"
            className="flex min-h-[380px] flex-col overflow-hidden rounded-xl border border-[rgba(30,10,51,0.16)] bg-[#1B0B2E] shadow-sm dark:border-[rgba(244,236,252,0.14)] dark:bg-[#130722] lg:min-h-[540px]"
          >
            <div className="flex items-center justify-between border-b border-[rgba(244,236,252,0.1)] bg-[#140823] px-4 py-2 font-mono text-[11px] text-[#BBA6D4] dark:bg-[#0D0518]">
              <div className="flex items-center gap-2">
                <span>main.kode</span>
                {liveChecking && (
                  <span className="inline-flex items-center gap-1 text-[#C58BF2]">
                    <Loader2 className="h-2.5 w-2.5 animate-spin" />
                    checking
                  </span>
                )}
              </div>
              <div className="flex items-center gap-3">
                <span className="hidden sm:inline opacity-75">⌘/Ctrl + Enter</span>
                <span
                  className={
                    sourceBytes > limits.max_source_bytes ? "text-[#FF6F83]" : "text-[#BBA6D4]"
                  }
                >
                  {sourceBytes.toLocaleString("en-US")} / {limits.max_source_bytes.toLocaleString("en-US")} B
                </span>
              </div>
            </div>

            <div className="relative flex flex-1 overflow-hidden">
              <div
                ref={lineGutterRef}
                aria-hidden="true"
                className={`${mono.className} select-none overflow-hidden border-r border-[rgba(244,236,252,0.08)] bg-[#140823] py-4 pl-2.5 pr-3 text-right text-[13.5px] leading-[24px] text-[#8B73A8] dark:bg-[#0D0518]`}
              >
                {Array.from({ length: lineCount }, (_, idx) => {
                  const ln = idx + 1;
                  const isHighlighted = highlightedLine === ln;
                  const diagSeverity = diagnosticByLine.get(ln);
                  return (
                    <div
                      key={ln}
                      className={`flex items-center justify-end gap-1.5 ${
                        isHighlighted ? "rounded bg-[#7B2FBE]/45 px-1 text-[#FFE0A6]" : ""
                      }`}
                    >
                      {diagSeverity && (
                        <span
                          className={`h-1.5 w-1.5 rounded-full ${
                            diagSeverity === "error" ? "bg-[#FF6F83]" : "bg-[#F5A623]"
                          }`}
                        />
                      )}
                      <span>{ln}</span>
                    </div>
                  );
                })}
              </div>

              <textarea
                ref={editorRef}
                value={source}
                onChange={(e) => {
                  setSource(e.target.value);
                  setSelectedExampleId("custom");
                  setIsCachedResult(false);
                  if (highlightedLine !== null) setHighlightedLine(null);
                }}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Kode source code"
                className={`${mono.className} flex-1 resize-none bg-transparent p-4 text-[13.5px] leading-[24px] text-[#F4ECFC] placeholder:text-[#8B73A8] focus:outline-none`}
              />
            </div>
          </section>

          {/* Right: Output / Diagnostics / Options */}
          <section
            aria-label="Playground output"
            className="flex min-h-[380px] flex-col overflow-hidden rounded-xl border border-[rgba(30,10,51,0.14)] bg-white shadow-sm dark:border-[rgba(244,236,252,0.14)] dark:bg-[#190A2B] lg:min-h-[540px]"
          >
            <Tabs
              value={activeTab}
              onValueChange={setActiveTab}
              className="flex flex-1 flex-col p-3"
            >
              <div className="flex flex-wrap items-center justify-between gap-2">
                <TabsList>
                  <TabsTrigger value="output">Output</TabsTrigger>
                  <TabsTrigger value="diagnostics">
                    Diagnostics
                    {diagnostics.length > 0 && (
                      <span className="ml-1.5 rounded-full bg-[#7B2FBE] px-1.5 py-0.5 font-mono text-[10px] leading-none text-white dark:bg-[#C58BF2] dark:text-[#12081F]">
                        {diagnostics.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="options">Options</TabsTrigger>
                </TabsList>

                <div className="flex flex-wrap items-center gap-1.5">
                  {isCachedResult && (
                    <Badge
                      variant="outline"
                      className="border-[#2FCB9F]/45 bg-[#2FCB9F]/10 font-mono text-[10px] text-[#0B5A44] dark:text-[#A9F2DD]"
                    >
                      Cached · 0ms
                    </Badge>
                  )}
                  {compileResult && !isCachedResult && (
                    <Badge
                      variant="outline"
                      className="border-[rgba(30,10,51,0.14)] font-mono text-[10px] text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:text-[#BBA6D4]"
                    >
                      {compileResult.duration_ms}ms
                    </Badge>
                  )}
                  {typeof compileResult?.binary_size_bytes === "number" && (
                    <Badge
                      variant="outline"
                      className="border-[rgba(30,10,51,0.14)] font-mono text-[10px] text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:text-[#BBA6D4]"
                    >
                      {formatBytes(compileResult.binary_size_bytes)}
                    </Badge>
                  )}
                  {executionResult && (
                    <Badge
                      variant="outline"
                      className={`font-mono text-[10px] ${
                        executionResult.exit_code === 0 && !executionResult.timed_out
                          ? "border-[#2FCB9F]/50 bg-[#2FCB9F]/10 text-[#0B5A44] dark:text-[#A9F2DD]"
                          : "border-[#FF6F83]/50 bg-[#FF6F83]/10 text-[#7A1023] dark:text-[#FFC5CE]"
                      }`}
                    >
                      exit {executionResult.exit_code ?? "null"}
                    </Badge>
                  )}
                </div>
              </div>

              <TabsContent value="output" className="flex-1 overflow-auto">
                {runningAction ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] p-6 text-center text-sm text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] dark:text-[#BBA6D4]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#7B2FBE] dark:text-[#C58BF2]" />
                    <p className="font-medium">
                      {runningAction === "check"
                        ? "Type-checking…"
                        : "Compiling & linking…"}
                    </p>
                    <span className="font-mono text-xs tabular-nums opacity-80">
                      {elapsedMs}ms
                    </span>
                  </div>
                ) : !compileResult && !executionResult ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-lg border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] p-6 text-center text-sm text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] dark:text-[#BBA6D4]">
                    <Terminal className="h-6 w-6 opacity-50" />
                    <p>Press Run (⌘/Ctrl + Enter) to see output.</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {compileResult?.timed_out && (
                      <Alert variant="warning">
                        <AlertTitle>Compilation timed out</AlertTitle>
                        <AlertDescription>
                          Exceeded {limits.compile_timeout_ms / 1000}s compile limit.
                        </AlertDescription>
                      </Alert>
                    )}

                    {executionResult?.timed_out && (
                      <Alert variant="warning">
                        <AlertTitle>Execution timed out</AlertTitle>
                        <AlertDescription>
                          Exceeded {limits.exec_timeout_ms / 1000}s runtime limit.
                        </AlertDescription>
                      </Alert>
                    )}

                    {executionResult && (
                      <div className="overflow-hidden rounded-lg border border-[rgba(30,10,51,0.16)] bg-[#1B0B2E] dark:border-[rgba(244,236,252,0.14)] dark:bg-[#130722]">
                        <div className="flex items-center justify-between border-b border-[rgba(244,236,252,0.1)] bg-[#140823] px-3.5 py-1.5 font-mono text-[11px] text-[#BBA6D4] dark:bg-[#0D0518]">
                          <span>stdout</span>
                          {executionResult.stdout_truncated && (
                            <span className="text-[#F5A623]">truncated</span>
                          )}
                        </div>
                        <pre
                          className={`${mono.className} max-h-[360px] overflow-auto p-4 text-[13px] leading-6 text-[#F4ECFC] whitespace-pre-wrap break-words`}
                        >
                          <code>{executionResult.stdout || "(no stdout)"}</code>
                        </pre>
                      </div>
                    )}

                    {executionResult?.stderr && (
                      <div className="overflow-hidden rounded-lg border border-[#FF6F83]/40 bg-[#FF6F83]/10">
                        <div className="flex items-center justify-between border-b border-[#FF6F83]/30 bg-[#FF6F83]/15 px-3.5 py-1.5 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]">
                          <span>stderr</span>
                          {executionResult.stderr_truncated && <span>truncated</span>}
                        </div>
                        <pre
                          className={`${mono.className} max-h-[240px] overflow-auto p-4 text-[12.5px] leading-5 text-[#7A1023] dark:text-[#FFC5CE] whitespace-pre-wrap break-words`}
                        >
                          <code>{executionResult.stderr}</code>
                        </pre>
                      </div>
                    )}

                    {executionResult?.signal !== null && executionResult?.signal !== undefined && (
                      <p className="font-mono text-xs text-[#7A1023] dark:text-[#FFC5CE]">
                        Terminated by signal: {String(executionResult.signal)}
                      </p>
                    )}

                    {compileResult && !executionResult && compileResult.success && (
                      <Alert variant="success">
                        <AlertTitle>Check passed</AlertTitle>
                        <AlertDescription>
                          Zero errors reported{isCachedResult ? " (cached)." : ` in ${compileResult.duration_ms}ms.`}
                        </AlertDescription>
                      </Alert>
                    )}

                    {/* Collapsed-by-default Compiler log */}
                    {compileResult?.stderr && (
                      <details className="group rounded-lg border border-[rgba(30,10,51,0.14)] bg-[#F4F0F7] dark:border-[rgba(244,236,252,0.14)] dark:bg-[#12081F]">
                        <summary className="flex cursor-pointer list-none items-center gap-1.5 px-3.5 py-2 font-mono text-[11px] font-medium text-[#5B4378] dark:text-[#BBA6D4]">
                          <ChevronRight className="h-3.5 w-3.5 transition-transform group-open:rotate-90" />
                          <span>Compiler log</span>
                        </summary>
                        <pre
                          className={`${mono.className} max-h-[200px] overflow-auto border-t border-[rgba(30,10,51,0.1)] p-3.5 text-[12px] leading-5 text-[#1E0A33] dark:border-[rgba(244,236,252,0.1)] dark:text-[#F4ECFC] whitespace-pre-wrap break-words`}
                        >
                          <code>{compileResult.stderr}</code>
                        </pre>
                      </details>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="diagnostics" className="flex-1 overflow-auto">
                {diagnostics.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-lg border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] p-6 text-center text-sm text-[#5B4378] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] dark:text-[#BBA6D4]">
                    <CheckCircle2 className="mb-2 h-5 w-5 text-[#2FCB9F]" />
                    <p>No diagnostics.</p>
                  </div>
                ) : (
                  <ul className="space-y-2">
                    {diagnostics.map((d, idx) => {
                      const isError = d.severity === "error";
                      return (
                        <li key={`${d.code ?? "diag"}-${d.line ?? 0}-${idx}`}>
                          <button
                            type="button"
                            onClick={() => jumpToLine(d.line, d.column)}
                            className={`w-full rounded-lg border p-3 text-left transition-colors ${
                              isError
                                ? "border-[#FF6F83]/45 bg-[#FF6F83]/10 hover:bg-[#FF6F83]/20"
                                : "border-[#F5A623]/45 bg-[#F5A623]/10 hover:bg-[#F5A623]/20"
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                              <span
                                className={`rounded px-1.5 py-0.5 text-[10px] font-semibold uppercase ${
                                  isError
                                    ? "bg-[#FF6F83] text-[#1E0A33]"
                                    : "bg-[#F5A623] text-[#1E0A33]"
                                }`}
                              >
                                {d.severity}
                              </span>
                              {d.code && <span className="font-semibold">{d.code}</span>}
                              {d.line !== null && (
                                <span className="text-[#5B4378] dark:text-[#BBA6D4]">
                                  line {d.line}
                                  {d.column !== null ? `:${d.column}` : ""}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs font-medium">{d.message}</p>
                            {d.help && (
                              <p className="mt-1 font-mono text-[11px] text-[#5B4378] dark:text-[#BBA6D4]">
                                help: {d.help}
                              </p>
                            )}
                          </button>
                        </li>
                      );
                    })}
                  </ul>
                )}
              </TabsContent>

              <TabsContent value="options" className="flex-1 space-y-4 overflow-auto">
                <div>
                  <label
                    htmlFor="playground-opt"
                    className="mb-1.5 block text-xs font-semibold"
                  >
                    Optimization level
                  </label>
                  <div className="w-[180px]">
                    <Select
                      value={optLevel}
                      onValueChange={(value) => setOptLevel(value as OptLevel)}
                    >
                      <SelectTrigger id="playground-opt" aria-label="Optimization level">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="debug">debug (fastest)</SelectItem>
                        <SelectItem value="default">default</SelectItem>
                        <SelectItem value="release">release</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>

                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label htmlFor="playground-args" className="text-xs font-semibold">
                      CLI Arguments
                    </label>
                    <span
                      className={`font-mono text-[11px] ${
                        parsedArgs.length > limits.max_args
                          ? "text-[#FF6F83]"
                          : "text-[#5B4378] dark:text-[#BBA6D4]"
                      }`}
                    >
                      {parsedArgs.length} / {limits.max_args}
                    </span>
                  </div>
                  <input
                    id="playground-args"
                    type="text"
                    value={argsRaw}
                    onChange={(e) => {
                      setArgsRaw(e.target.value);
                      setIsCachedResult(false);
                    }}
                    placeholder='e.g. --name "Asha"'
                    className={`${mono.className} w-full rounded-md border border-[rgba(30,10,51,0.18)] bg-white px-3 py-2 text-xs text-[#1E0A33] placeholder:text-[#8B73A8] focus:outline-none focus:ring-2 focus:ring-[#7B2FBE]/40 dark:border-[rgba(244,236,252,0.18)] dark:bg-[#12081F] dark:text-[#F4ECFC] dark:focus:ring-[#C58BF2]/40`}
                  />
                </div>

                <div>
                  <label htmlFor="playground-stdin" className="mb-1.5 block text-xs font-semibold">
                    Standard Input (stdin)
                  </label>
                  <textarea
                    id="playground-stdin"
                    rows={4}
                    value={stdin}
                    onChange={(e) => {
                      setStdin(e.target.value);
                      setIsCachedResult(false);
                    }}
                    placeholder="Optional input passed to your program…"
                    className={`${mono.className} w-full rounded-md border border-[rgba(30,10,51,0.18)] bg-white p-3 text-xs text-[#1E0A33] placeholder:text-[#8B73A8] focus:outline-none focus:ring-2 focus:ring-[#7B2FBE]/40 dark:border-[rgba(244,236,252,0.18)] dark:bg-[#12081F] dark:text-[#F4ECFC] dark:focus:ring-[#C58BF2]/40`}
                  />
                </div>

                {backendInfo && (
                  <div className="rounded-lg border border-[rgba(30,10,51,0.12)] bg-[#F4F0F7] p-3 font-mono text-[11px] text-[#5B4378] dark:border-[rgba(244,236,252,0.12)] dark:bg-[#12081F] dark:text-[#BBA6D4]">
                    <div>
                      target: {backendInfo.target_arch}-{backendInfo.target_os}
                    </div>
                    <div>
                      sandbox:{" "}
                      {typeof backendInfo.sandbox === "string"
                        ? backendInfo.sandbox
                        : String((backendInfo.sandbox as Record<string, unknown>)?.mode ?? "rlimit")}
                    </div>
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </section>
        </div>

        {/* Compact status bar */}
        <footer className="flex flex-wrap items-center justify-between gap-2 px-1 font-mono text-[11px] text-[#5B4378] dark:text-[#BBA6D4]">
          <span>
            {formatBytes(limits.max_source_bytes)} max · {limits.exec_timeout_ms / 1000}s limit ·{" "}
            {limits.rate_limit_requests}/{limits.rate_limit_window_secs ?? 60}s
            {backendInfo?.target_arch ? ` · ${backendInfo.target_arch}-${backendInfo.target_os}` : ""}
          </span>
          <span>
            {backendCount} backend{backendCount === 1 ? "" : "s"} · opt={optLevel}
          </span>
        </footer>
      </main>
    </div>
  );
}
