"use client";

import React, { useCallback, useEffect, useMemo, useRef, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Figtree, JetBrains_Mono } from "next/font/google";
import {
  AlertCircle,
  Check,
  CheckCircle2,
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

type BackendStatus = "connecting" | "ready" | "busy" | "rate_limited" | "offline";
type ActiveAction = "run" | "check" | null;

function formatBytes(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KiB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MiB`;
}

export function PlaygroundClient() {
  const defaultExample = PLAYGROUND_EXAMPLES[0];

  const [selectedExampleId, setSelectedExampleId] = useState<string>(defaultExample.id);
  const [source, setSource] = useState<string>(defaultExample.code);
  const [optLevel, setOptLevel] = useState<OptLevel>("default");
  const [argsRaw, setArgsRaw] = useState<string>("");
  const [stdin, setStdin] = useState<string>("");
  const [activeTab, setActiveTab] = useState<string>("output");
  const [highlightedLine, setHighlightedLine] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const [backendStatus, setBackendStatus] = useState<BackendStatus>("connecting");
  const [backendInfo, setBackendInfo] = useState<InfoResponse | null>(null);
  const [backendLatencyMs, setBackendLatencyMs] = useState<number | null>(null);
  const [backendCount] = useState<number>(() => getConfiguredBackends().length);

  const [runningAction, setRunningAction] = useState<ActiveAction>(null);
  const [compileResult, setCompileResult] = useState<CompileResult | null>(null);
  const [executionResult, setExecutionResult] = useState<ExecutionResult | null>(null);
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
  const retryTimerRef = useRef<number | null>(null);
  const lastModeRef = useRef<"run" | "check">("run");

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
  const diagnostics: Diagnostic[] = compileResult?.diagnostics ?? [];

  // Load persisted snippet from localStorage on mount
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem(STORAGE_KEY_SOURCE);
      if (saved && saved.trim().length > 0 && utf8ByteLength(saved) <= DEFAULT_PLAYGROUND_LIMITS.max_source_bytes) {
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

  // Persist snippet and opt level to localStorage
  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_SOURCE, source);
    } catch {
      // ignore quota / privacy mode errors
    }
  }, [source]);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY_OPT, optLevel);
    } catch {
      // ignore
    }
  }, [optLevel]);

  // Eager non-blocking pre-warm on mount: GET /api/v1/ping and GET /api/v1/info
  const warmBackend = useCallback(async () => {
    const controller = new AbortController();
    setBackendStatus("connecting");

    try {
      const pingRes = await playgroundClient.ping(controller.signal);
      setBackendLatencyMs(pingRes.latencyMs);
      setBackendStatus("ready");

      // Fetch compiler version + limits in the background
      try {
        const infoRes = await playgroundClient.info(controller.signal);
        setBackendInfo(infoRes.data);
      } catch {
        // Non-fatal: ping already succeeded
      }
    } catch (err) {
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
    }

    return () => controller.abort();
  }, []);

  useEffect(() => {
    void warmBackend();
  }, [warmBackend]);

  // Live cooldown countdown for HTTP 429 RATE_LIMITED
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

  // Cleanup on unmount
  useEffect(() => {
    return () => {
      abortRef.current?.abort();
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

  const runRequest = useCallback(
    async (mode: "run" | "check", attempt = 0) => {
      if (rateLimitSecs > 0) return;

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

      cancelInFlight();
      const controller = new AbortController();
      abortRef.current = controller;

      setRunningAction(mode);
      setErrorBanner(null);
      setHighlightedLine(null);

      try {
        if (checkOnly) {
          const { data, latencyMs } = await playgroundClient.compile(
            { source, opt_level: optLevel, check_only: true },
            controller.signal
          );
          setBackendLatencyMs(latencyMs);
          setBackendStatus("ready");
          setRetryAttempt(0);
          setCompileResult(data.compile);
          setExecutionResult(null);
          setActiveTab(data.compile.diagnostics.length > 0 ? "diagnostics" : "output");
        } else {
          const { data, latencyMs } = await playgroundClient.execute(
            {
              source,
              opt_level: optLevel,
              args: validation.args,
              stdin: stdin.length > 0 ? stdin : undefined,
            },
            controller.signal
          );
          setBackendLatencyMs(latencyMs);
          setBackendStatus("ready");
          setRetryAttempt(0);
          setCompileResult(data.compile);
          setExecutionResult(data.execution);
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
              message: `${err.message} Retry automatically unlocks in ${waitSecs}s.`,
              code: err.code,
            });
            return;
          }

          if (err.code === "SERVICE_BUSY") {
            setBackendStatus("busy");
            const nextAttempt = attempt + 1;
            setRetryAttempt(nextAttempt);
            setErrorBanner({
              title: "Compiler busy",
              message: `${err.message} All concurrent slots (${limits.max_concurrent_jobs}) are in use.`,
              code: err.code,
              retryable: true,
            });
            return;
          }

          if (err.code === "NETWORK_ERROR") {
            setBackendStatus("offline");
          }

          setErrorBanner({
            title: err.code === "FORBIDDEN" ? "Origin blocked" : "Playground request failed",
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
    [source, argsRaw, stdin, optLevel, limits, rateLimitSecs, cancelInFlight]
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

  // Global Cmd/Ctrl + Enter shortcut to run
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
    setArgsRaw(ex.args ?? "");
    setStdin(ex.stdin ?? "");
    setCompileResult(null);
    setExecutionResult(null);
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
    const colOffset = column && column > 1 ? Math.min(column - 1, lines[clampedLine - 1].length) : 0;
    const pos = offset + colOffset;

    editorRef.current.focus();
    editorRef.current.setSelectionRange(pos, pos);

    const lineHeight = 22.75;
    editorRef.current.scrollTop = Math.max(0, (clampedLine - 3) * lineHeight);
    setHighlightedLine(clampedLine);
  };

  const handleCopyCode = async () => {
    try {
      await navigator.clipboard.writeText(source);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1600);
    } catch {
      // clipboard unavailable
    }
  };

  const statusBadge = (() => {
    if (backendStatus === "ready") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#2FCB9F]/50 bg-[#2FCB9F]/10 font-mono text-[11px] text-[#0B5A44] dark:text-[#A9F2DD]"
        >
          <span className="h-1.5 w-1.5 rounded-full bg-[#2FCB9F]" aria-hidden="true" />
          <span>
            Ready{backendInfo?.compiler_version ? ` · ${backendInfo.compiler_version}` : ""}
            {backendLatencyMs !== null ? ` · ${backendLatencyMs}ms` : ""}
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
          <span>Waking backend…</span>
        </Badge>
      );
    }
    if (backendStatus === "busy") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#F5A623]/50 bg-[#F5A623]/10 font-mono text-[11px] text-[#6F4300] dark:text-[#FFE0A6]"
        >
          <Clock className="h-3 w-3" />
          <span>Queue busy</span>
        </Badge>
      );
    }
    if (backendStatus === "rate_limited") {
      return (
        <Badge
          variant="outline"
          className="gap-1.5 border-[#FF6F83]/50 bg-[#FF6F83]/10 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]"
        >
          <Clock className="h-3 w-3" />
          <span>Cooldown {rateLimitSecs}s</span>
        </Badge>
      );
    }
    return (
      <Badge
        variant="outline"
        className="gap-1.5 border-[#FF6F83]/50 bg-[#FF6F83]/10 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]"
      >
        <AlertCircle className="h-3 w-3" />
        <span>Offline</span>
      </Badge>
    );
  })();

  const isDisabled = runningAction !== null || rateLimitSecs > 0 || autoRetrying;

  return (
    <div className={`${sans.className} flex min-h-screen flex-col bg-[#F4F0F7] text-[#1E0A33] dark:bg-[#12081F] dark:text-[#F4ECFC]`}>
      {/* Top header */}
      <header className="sticky top-0 z-40 border-b border-[rgba(30,10,51,0.14)] bg-white dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B]">
        <div className="mx-auto flex h-14 max-w-[1440px] items-center justify-between gap-4 px-4 sm:px-6">
          <div className="flex items-center gap-3">
            <Link href="/kode" className="flex items-center gap-2 focus-visible:outline-none">
              <Image
                src="/kode/logo.png"
                alt="Kode logo"
                width={30}
                height={30}
                className="h-7 w-7 rounded-[5px] object-contain"
                priority
                unoptimized
              />
              <span className="text-[15px] font-semibold tracking-tight text-[#1E0A33] dark:text-[#F4ECFC]">
                Kode
              </span>
            </Link>
            <span className="text-[rgba(30,10,51,0.25)] dark:text-[rgba(244,236,252,0.25)]" aria-hidden="true">
              /
            </span>
            <h1 className="text-sm font-semibold text-[#7B2FBE] dark:text-[#C58BF2]">Playground</h1>
          </div>

          <nav aria-label="Playground navigation" className="flex items-center gap-4 text-sm">
            <Link href="/kode/guide" className="hidden text-[#5B4378] dark:text-[#BBA6D4] hover:text-[#1E0A33] dark:text-[#F4ECFC] sm:inline">
              Docs
            </Link>
            <Link
              href="/kode/examples"
              className="hidden text-[#5B4378] dark:text-[#BBA6D4] hover:text-[#1E0A33] dark:text-[#F4ECFC] sm:inline"
            >
              Examples
            </Link>
            <div className="hidden sm:flex">{statusBadge}</div>
          </nav>
        </div>
      </header>

      {/* Toolbar */}
      <div className="border-b border-[rgba(30,10,51,0.14)] bg-white dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B]">
        <div className="mx-auto flex max-w-[1440px] flex-wrap items-center justify-between gap-3 px-4 py-2.5 sm:px-6">
          <div className="flex flex-wrap items-center gap-2.5">
            <div className="w-[190px]">
              <Select
                value={selectedExampleId === "custom" ? undefined : selectedExampleId}
                onValueChange={handleSelectExample}
              >
                <SelectTrigger aria-label="Choose a starter example">
                  <SelectValue placeholder="Custom snippet" />
                </SelectTrigger>
                <SelectContent>
                  {PLAYGROUND_EXAMPLES.map((ex) => (
                    <SelectItem key={ex.id} value={ex.id}>
                      {ex.label}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="w-[125px]">
              <Select
                value={optLevel}
                onValueChange={(value) => setOptLevel(value as OptLevel)}
              >
                <SelectTrigger aria-label="Optimization level">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="default">default</SelectItem>
                  <SelectItem value="debug">debug</SelectItem>
                  <SelectItem value="release">release</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={handleCopyCode}
              className="h-9 border-[rgba(30,10,51,0.18)] bg-white dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] text-[#1E0A33] dark:text-[#F4ECFC] hover:bg-[#EBDDFB]/50 dark:hover:bg-[#2B144A]/50"
              aria-label="Copy source code"
            >
              {copied ? <Check className="mr-1.5 h-3.5 w-3.5 text-[#2FCB9F]" /> : <Copy className="mr-1.5 h-3.5 w-3.5" />}
              {copied ? "Copied" : "Copy"}
            </Button>

            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => handleSelectExample(PLAYGROUND_EXAMPLES[0].id)}
              className="h-9 border-[rgba(30,10,51,0.18)] bg-white dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] text-[#1E0A33] dark:text-[#F4ECFC] hover:bg-[#EBDDFB]/50 dark:hover:bg-[#2B144A]/50"
              aria-label="Reset to Hello World"
            >
              <RotateCcw className="mr-1.5 h-3.5 w-3.5" />
              Reset
            </Button>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {runningAction || autoRetrying ? (
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={cancelInFlight}
                className="h-9 border-[#FF6F83]/50 bg-[#FF6F83]/10 text-[#7A1023] dark:text-[#FFC5CE] hover:bg-[#FF6F83]/20"
              >
                <Square className="mr-1.5 h-3.5 w-3.5" />
                Cancel
              </Button>
            ) : null}

            <Button
              type="button"
              variant="outline"
              size="sm"
              disabled={isDisabled}
              onClick={() => void runRequest("check")}
              className="h-9 border-[rgba(30,10,51,0.18)] bg-white dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] font-semibold text-[#1E0A33] dark:text-[#F4ECFC] hover:bg-[#EBDDFB]/50 dark:hover:bg-[#2B144A]/50"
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
              className="h-9 bg-[#7B2FBE] font-semibold text-white hover:bg-[#6623A1] dark:bg-[#C58BF2] dark:text-[#12081F] dark:hover:bg-[#D6A8F7]"
            >
              {runningAction === "run" ? (
                <Loader2 className="mr-1.5 h-3.5 w-3.5 animate-spin" />
              ) : (
                <Play className="mr-1.5 h-3.5 w-3.5" />
              )}
              {rateLimitSecs > 0 ? `Wait ${rateLimitSecs}s` : "Run"}
            </Button>

            <span className="hidden font-mono text-[11px] text-[#5B4378] dark:text-[#BBA6D4] lg:inline">
              ⌘/Ctrl + Enter
            </span>
          </div>
        </div>
      </div>

      {/* Main split workspace */}
      <main className="mx-auto flex w-full max-w-[1440px] flex-1 flex-col gap-4 px-4 py-4 sm:px-6">
        <div className="sm:hidden">{statusBadge}</div>

        {errorBanner && (
          <Alert
            variant={
              errorBanner.code === "SERVICE_BUSY"
                ? "warning"
                : errorBanner.code === "RATE_LIMITED"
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
                  className="h-8 border-current bg-white/80 text-xs"
                >
                  <RefreshCw className="mr-1.5 h-3 w-3" />
                  Retry with backoff
                </Button>
              )}
            </div>
          </Alert>
        )}

        <div className="grid flex-1 gap-4 lg:grid-cols-2">
          {/* Left: Code editor */}
          <section
            aria-label="Kode source editor"
            className="flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-[rgba(30,10,51,0.18)] bg-[#1B0B2E] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#130722] shadow-sm lg:min-h-[560px]"
          >
            <div className="flex items-center justify-between border-b border-[rgba(244,236,252,0.12)] bg-[#140823] dark:bg-[#0D0518] px-4 py-2 font-mono text-xs text-[#BBA6D4]">
              <span>main.kode</span>
              <span
                className={
                  sourceBytes > limits.max_source_bytes ? "text-[#FF6F83]" : "text-[#BBA6D4]"
                }
              >
                {sourceBytes.toLocaleString("en-US")} / {limits.max_source_bytes.toLocaleString("en-US")} B
              </span>
            </div>

            <div className="relative flex flex-1 overflow-hidden">
              <div
                ref={lineGutterRef}
                aria-hidden="true"
                className={`${mono.className} select-none overflow-hidden border-r border-[rgba(244,236,252,0.12)] bg-[#140823] dark:bg-[#0D0518] py-3.5 pl-3 pr-2.5 text-right text-[13px] leading-[22.75px] text-[#5B4378] dark:text-[#BBA6D4]`}
              >
                {Array.from({ length: lineCount }, (_, idx) => {
                  const ln = idx + 1;
                  const isHighlighted = highlightedLine === ln;
                  return (
                    <div
                      key={ln}
                      className={isHighlighted ? "rounded bg-[#7B2FBE]/40 px-1 text-[#FFE0A6]" : ""}
                    >
                      {ln}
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
                  if (highlightedLine !== null) setHighlightedLine(null);
                }}
                onKeyDown={handleEditorKeyDown}
                onScroll={handleEditorScroll}
                spellCheck={false}
                autoCapitalize="off"
                autoComplete="off"
                autoCorrect="off"
                aria-label="Kode source code"
                className={`${mono.className} flex-1 resize-none bg-transparent p-3.5 text-[13px] leading-[22.75px] text-[#F4ECFC] placeholder:text-[#5B4378] dark:text-[#BBA6D4] focus:outline-none`}
              />
            </div>
          </section>

          {/* Right: Results / Diagnostics / Args & Stdin */}
          <section
            aria-label="Playground output and diagnostics"
            className="flex min-h-[420px] flex-col overflow-hidden rounded-lg border border-[rgba(30,10,51,0.14)] bg-white dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B] shadow-sm lg:min-h-[560px]"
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
                      <span className="ml-1.5 rounded-full bg-[#7B2FBE] dark:bg-[#C58BF2] dark:text-[#12081F] px-1.5 py-0.5 font-mono text-[10px] leading-none text-white">
                        {diagnostics.length}
                      </span>
                    )}
                  </TabsTrigger>
                  <TabsTrigger value="args">
                    Args &amp; Stdin
                    {parsedArgs.length > 0 && (
                      <span className="ml-1.5 font-mono text-[10px] text-[#5B4378] dark:text-[#BBA6D4]">
                        ({parsedArgs.length})
                      </span>
                    )}
                  </TabsTrigger>
                </TabsList>

                <div className="flex flex-wrap items-center gap-1.5">
                  {compileResult && (
                    <Badge
                      variant="outline"
                      className="font-mono text-[10px] border-[rgba(30,10,51,0.14)] dark:border-[rgba(244,236,252,0.16)] text-[#5B4378] dark:text-[#BBA6D4]"
                    >
                      compile {compileResult.duration_ms}ms
                    </Badge>
                  )}
                  {typeof compileResult?.binary_size_bytes === "number" && (
                    <Badge
                      variant="outline"
                      className="font-mono text-[10px] border-[rgba(30,10,51,0.14)] dark:border-[rgba(244,236,252,0.16)] text-[#5B4378] dark:text-[#BBA6D4]"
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
                      exit {executionResult.exit_code ?? "null"} · {executionResult.duration_ms}ms
                    </Badge>
                  )}
                </div>
              </div>

              <TabsContent value="output" className="flex-1 overflow-auto">
                {runningAction ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] p-6 text-center text-sm text-[#5B4378] dark:text-[#BBA6D4]">
                    <Loader2 className="h-5 w-5 animate-spin text-[#7B2FBE] dark:text-[#C58BF2]" />
                    <p>
                      {runningAction === "check"
                        ? "Type-checking with kode check…"
                        : "Compiling and running in sandbox…"}
                    </p>
                  </div>
                ) : !compileResult && !executionResult ? (
                  <div className="flex h-full min-h-[260px] flex-col items-center justify-center gap-2 rounded-md border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] p-6 text-center text-sm text-[#5B4378] dark:text-[#BBA6D4]">
                    <Terminal className="h-6 w-6 text-[#BBA6D4]" />
                    <p>Click Run (or press ⌘/Ctrl + Enter) to compile and execute.</p>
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
                      <div className="overflow-hidden rounded-md border border-[rgba(30,10,51,0.18)] bg-[#1B0B2E] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#130722]">
                        <div className="flex items-center justify-between border-b border-[rgba(244,236,252,0.12)] bg-[#140823] dark:bg-[#0D0518] px-3 py-1.5 font-mono text-[11px] text-[#BBA6D4]">
                          <span>stdout</span>
                          {executionResult.stdout_truncated && (
                            <span className="text-[#F5A623]">truncated</span>
                          )}
                        </div>
                        <pre
                          className={`${mono.className} max-h-[340px] overflow-auto p-3.5 text-[13px] leading-6 text-[#F4ECFC] whitespace-pre-wrap break-words`}
                        >
                          <code>{executionResult.stdout || "(no stdout)"}</code>
                        </pre>
                      </div>
                    )}

                    {(executionResult?.stderr || compileResult?.stderr) && (
                      <div className="overflow-hidden rounded-md border border-[#FF6F83]/45 bg-[#FF6F83]/10">
                        <div className="flex items-center justify-between border-b border-[#FECACA] bg-[#FEE2E2] px-3 py-1.5 font-mono text-[11px] text-[#7A1023] dark:text-[#FFC5CE]">
                          <span>{executionResult?.stderr ? "runtime stderr" : "compiler stderr"}</span>
                          {executionResult?.stderr_truncated && <span>truncated</span>}
                        </div>
                        <pre
                          className={`${mono.className} max-h-[260px] overflow-auto p-3.5 text-[12.5px] leading-5 text-[#7A1023] dark:text-[#FFC5CE] whitespace-pre-wrap break-words`}
                        >
                          <code>{executionResult?.stderr || compileResult?.stderr}</code>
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
                          Zero errors reported in {compileResult.duration_ms}ms.
                        </AlertDescription>
                      </Alert>
                    )}
                  </div>
                )}
              </TabsContent>

              <TabsContent value="diagnostics" className="flex-1 overflow-auto">
                {diagnostics.length === 0 ? (
                  <div className="flex min-h-[220px] flex-col items-center justify-center rounded-md border border-dashed border-[rgba(30,10,51,0.16)] bg-[#F4F0F7] dark:border-[rgba(244,236,252,0.16)] dark:bg-[#12081F] p-6 text-center text-sm text-[#5B4378] dark:text-[#BBA6D4]">
                    <CheckCircle2 className="mb-2 h-5 w-5 text-[#2FCB9F]" />
                    <p>No diagnostics reported.</p>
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
                            className={`w-full rounded-md border p-3 text-left transition-colors ${
                              isError
                                ? "border-[#FF6F83]/45 bg-[#FF6F83]/10 hover:bg-[#FF6F83]/20"
                                : "border-[#F5A623]/45 bg-[#F5A623]/10 hover:bg-[#F5A623]/20"
                            }`}
                          >
                            <div className="flex flex-wrap items-center gap-2 font-mono text-xs">
                              <span
                                className={`rounded px-1.5 py-0.5 font-semibold uppercase text-[10px] ${
                                  isError
                                    ? "bg-[#FF6F83] text-[#1E0A33]"
                                    : "bg-[#F5A623] text-[#1E0A33]"
                                }`}
                              >
                                {d.severity}
                              </span>
                              {d.code && (
                                <span className="font-semibold text-[#1E0A33] dark:text-[#F4ECFC]">{d.code}</span>
                              )}
                              {d.line !== null && (
                                <span className="text-[#5B4378] dark:text-[#BBA6D4]">
                                  line {d.line}
                                  {d.column !== null ? `:${d.column}` : ""}
                                </span>
                              )}
                            </div>
                            <p className="mt-1.5 text-xs font-medium text-[#1E0A33] dark:text-[#F4ECFC]">{d.message}</p>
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

              <TabsContent value="args" className="flex-1 space-y-4 overflow-auto">
                <div>
                  <div className="mb-1.5 flex items-center justify-between">
                    <label
                      htmlFor="playground-args"
                      className="text-xs font-semibold text-[#1E0A33] dark:text-[#F4ECFC]"
                    >
                      CLI Arguments
                    </label>
                    <span
                      className={`font-mono text-[11px] ${
                        parsedArgs.length > limits.max_args ? "text-[#FF6F83]" : "text-[#5B4378] dark:text-[#BBA6D4]"
                      }`}
                    >
                      {parsedArgs.length} / {limits.max_args}
                    </span>
                  </div>
                  <input
                    id="playground-args"
                    type="text"
                    value={argsRaw}
                    onChange={(e) => setArgsRaw(e.target.value)}
                    placeholder='e.g. --port 8080 "hello world"'
                    className={`${mono.className} w-full rounded-md border border-[rgba(30,10,51,0.18)] bg-white dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] px-3 py-2 text-xs text-[#1E0A33] dark:text-[#F4ECFC] placeholder:text-[#BBA6D4] focus:outline-none focus:ring-2 focus:ring-[#7B2FBE]/40 dark:focus:ring-[#C58BF2]/40`}
                  />
                  <p className="mt-1 text-[11px] text-[#5B4378] dark:text-[#BBA6D4]">
                    Available inside Kode via <code>args()</code>. Supports quoted values.
                  </p>
                </div>

                <div>
                  <label
                    htmlFor="playground-stdin"
                    className="mb-1.5 block text-xs font-semibold text-[#1E0A33] dark:text-[#F4ECFC]"
                  >
                    Standard Input (stdin)
                  </label>
                  <textarea
                    id="playground-stdin"
                    rows={6}
                    value={stdin}
                    onChange={(e) => setStdin(e.target.value)}
                    placeholder="Optional input passed to your program…"
                    className={`${mono.className} w-full rounded-md border border-[rgba(30,10,51,0.18)] bg-white dark:border-[rgba(244,236,252,0.18)] dark:bg-[#190A2B] p-3 text-xs text-[#1E0A33] dark:text-[#F4ECFC] placeholder:text-[#BBA6D4] focus:outline-none focus:ring-2 focus:ring-[#7B2FBE]/40 dark:focus:ring-[#C58BF2]/40`}
                  />
                </div>
              </TabsContent>
            </Tabs>
          </section>
        </div>

        {/* Status / limits bar */}
        <footer className="flex flex-wrap items-center justify-between gap-2 rounded-md border border-[rgba(30,10,51,0.14)] bg-white dark:border-[rgba(244,236,252,0.16)] dark:bg-[#190A2B] px-4 py-2 font-mono text-[11px] text-[#5B4378] dark:text-[#BBA6D4]">
          <div className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>max source: {formatBytes(limits.max_source_bytes)}</span>
            <span>compile timeout: {limits.compile_timeout_ms / 1000}s</span>
            <span>exec timeout: {limits.exec_timeout_ms / 1000}s</span>
            <span>
              rate limit: {limits.rate_limit_requests}/{limits.rate_limit_window_secs ?? 60}s
            </span>
            {backendInfo?.target_arch && backendInfo?.target_os && (
              <span>
                target: {backendInfo.target_arch}-{backendInfo.target_os}
              </span>
            )}
          </div>
          <span>
            {backendCount} backend{backendCount === 1 ? "" : "s"} configured · direct browser calls
          </span>
        </footer>
      </main>
    </div>
  );
}

