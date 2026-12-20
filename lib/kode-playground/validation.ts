import { DEFAULT_PLAYGROUND_LIMITS, type PlaygroundLimits } from "./types";

const encoder = new TextEncoder();

export function utf8ByteLength(value: string): number {
  return encoder.encode(value).length;
}

/**
 * Safely splits a CLI arguments line into an array of strings supporting
 * single and double quotes plus backslash escaping inside double quotes.
 */
export function parseArgsLine(raw: string): string[] {
  const args: string[] = [];
  let current = "";
  let inSingle = false;
  let inDouble = false;
  let hasToken = false;

  for (let i = 0; i < raw.length; i += 1) {
    const ch = raw[i];

    if (inSingle) {
      if (ch === "'") {
        inSingle = false;
      } else {
        current += ch;
      }
      continue;
    }

    if (inDouble) {
      if (ch === "\\" && i + 1 < raw.length) {
        current += raw[i + 1];
        i += 1;
      } else if (ch === '"') {
        inDouble = false;
      } else {
        current += ch;
      }
      continue;
    }

    if (ch === "'") {
      inSingle = true;
      hasToken = true;
      continue;
    }

    if (ch === '"') {
      inDouble = true;
      hasToken = true;
      continue;
    }

    if (/\s/.test(ch)) {
      if (hasToken) {
        args.push(current);
        current = "";
        hasToken = false;
      }
      continue;
    }

    current += ch;
    hasToken = true;
  }

  if (hasToken) {
    args.push(current);
  }

  return args;
}

export interface ValidationResult {
  ok: boolean;
  error?: string;
  sourceBytes: number;
  requestBytes: number;
  args: string[];
}

export function validatePlaygroundInput(
  input: {
    source: string;
    argsRaw?: string;
    stdin?: string;
    optLevel?: string;
    checkOnly?: boolean;
  },
  limits: PlaygroundLimits = DEFAULT_PLAYGROUND_LIMITS
): ValidationResult {
  const sourceBytes = utf8ByteLength(input.source);
  const args = input.argsRaw ? parseArgsLine(input.argsRaw) : [];
  const stdin = input.stdin ?? "";

  const payload = JSON.stringify({
    source: input.source,
    opt_level: input.optLevel ?? "default",
    ...(input.checkOnly ? { check_only: true } : { args, stdin }),
  });
  const requestBytes = utf8ByteLength(payload);

  if (input.source.trim().length === 0) {
    return {
      ok: false,
      error: "Write some Kode code before running or checking.",
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (input.source.includes("\u0000")) {
    return {
      ok: false,
      error: "Source code cannot contain NUL (\\0) bytes.",
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (sourceBytes > limits.max_source_bytes) {
    return {
      ok: false,
      error: `Source exceeds the ${limits.max_source_bytes.toLocaleString("en-US")} byte limit (${sourceBytes.toLocaleString("en-US")} B).`,
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (stdin.includes("\u0000")) {
    return {
      ok: false,
      error: "Stdin cannot contain NUL (\\0) bytes.",
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (args.length > limits.max_args) {
    return {
      ok: false,
      error: `Too many arguments (${args.length}). Maximum allowed is ${limits.max_args}.`,
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (args.some((arg) => arg.includes("\u0000"))) {
    return {
      ok: false,
      error: "Arguments cannot contain NUL (\\0) bytes.",
      sourceBytes,
      requestBytes,
      args,
    };
  }

  if (requestBytes > limits.max_request_bytes) {
    return {
      ok: false,
      error: `Request payload exceeds the ${limits.max_request_bytes.toLocaleString("en-US")} byte limit (${requestBytes.toLocaleString("en-US")} B).`,
      sourceBytes,
      requestBytes,
      args,
    };
  }

  return { ok: true, sourceBytes, requestBytes, args };
}

