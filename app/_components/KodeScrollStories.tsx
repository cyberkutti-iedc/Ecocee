"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { usePrefersReducedMotion } from "./KodeMotionPrimitives";

interface TourStep {
  id: string;
  title: string;
  summary: string;
  filename: string;
  code: string;
  output: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "types",
    title: "Types & inference",
    summary:
      "64-bit int and float, bool, string, bytes. Types are inferred when unambiguous; numbers never convert silently.",
    filename: "types.kode",
    code: `n: int = 42
f = 3.5                  // inferred float
name = "Asha"
print("\${name} is \${n}, ratio \${float(n) / f}")`,
    output: "Asha is 42, ratio 12.0",
  },
  {
    id: "optionals",
    title: "Optionals & narrowing",
    summary:
      "Use T? for values that may be none. Check with != none to narrow safely, or provide defaults with ??.",
    filename: "optionals.kode",
    code: `score: int? = none
score = 5
print(score ?? 0)
if score != none {
    print(score + 1)     // narrowed to int
}`,
    output: "5\n6",
  },
  {
    id: "classes",
    title: "Classes & interfaces",
    summary:
      "Reference types with default field values, named arguments, and explicit interface implementation instead of inheritance.",
    filename: "classes.kode",
    code: `interface Greeter {
    fn greet() -> string
}

class User implements Greeter {
    name: string
    fn greet() -> string => "hi \${name}"
}

u = User(name: "Asha")
print(u.greet())`,
    output: "hi Asha",
  },
  {
    id: "concurrency",
    title: "Tasks & channels",
    summary:
      "Spawn concurrent tasks and pass typed messages across Channel<T> with deterministic close and await.",
    filename: "channels.kode",
    code: `fn produce(out: Channel<int>) {
    for i in 0..3 { send(out, i) }
}

jobs: Channel<int> = channel()
t = spawn produce(jobs)
print(recv(jobs), recv(jobs), recv(jobs))
await t`,
    output: "0 1 2",
  },
  {
    id: "errors",
    title: "Errors as values",
    summary:
      "Throw structured Error(message, code) values and handle them with try/catch/finally or inline catch expressions.",
    filename: "errors.kode",
    code: `fn parse_port(raw: int) -> int {
    if raw <= 0 { throw Error(message: "invalid port", code: 400) }
    return raw
}

port = parse_port(-1) catch e { 8080 }
print("listening on", port)`,
    output: "listening on 8080",
  },
];

interface RecordedCommand {
  id: string;
  label: string;
  command: string;
  summary: string;
  lines: string[];
}

const RECORDED_COMMANDS: RecordedCommand[] = [
  {
    id: "run",
    label: "kode run",
    command: "kode run examples/basics/hello.kode",
    summary: "Compiles via LLVM and executes the native binary directly.",
    lines: [
      "$ kode run examples/basics/hello.kode",
      "hello, world",
    ],
  },
  {
    id: "check-json",
    label: "kode check --format=json",
    command: "kode check bad_opt.kode --format=json",
    summary:
      "Stable machine-readable diagnostic schema for editors, CI scripts, and coding agents.",
    lines: [
      "$ kode check bad_opt.kode --format=json",
      "[",
      "  {",
      '    "severity": "error",',
      '    "code": "E0220",',
      '    "message": "this may be none, so `.` is not allowed",',
      '    "file": "bad_opt.kode",',
      '    "line": 2,',
      '    "column": 12,',
      '    "end_column": 15,',
      '    "help": "use `a?.x` or check `if a != none` first"',
      "  }",
      "]",
    ],
  },
  {
    id: "explain",
    label: "kode explain E0220",
    command: "kode explain E0220",
    summary:
      "Offline compiler explanation built into the binary from crates/kode-cli/src/explain.rs.",
    lines: [
      "$ kode explain E0220",
      "E0220: A value that may be none cannot be used directly.",
      "",
      "Example that fails:",
      "  fn f(a: A?) -> int {",
      "      return a.x",
      "  }",
      "",
      "How it looks fixed:",
      "  return a!.x",
      '  // or: a?.name ?? "?"',
    ],
  },
  {
    id: "lsp",
    label: "kode lsp",
    command: "kode lsp",
    summary:
      "Language server over stdio powering diagnostics, hover, and completion in ECOCEE.kode for VS Code.",
    lines: [
      "$ kode lsp",
      "kode-lsp ready on stdio (v0.3.12 · ABI 0006)",
      "-> textDocument/publishDiagnostics: 0 errors",
    ],
  },
];

export function KodeLanguageScrollStory() {
  const [activeIdx, setActiveIdx] = useState(0);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveIdx(idx);
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const active = TOUR_STEPS[activeIdx];

  return (
    <section
      id="tour"
      className="border-t border-[var(--kode-border)] bg-[var(--kode-surface)] py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
            Language tour
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
            Small enough to hold in your head
          </h2>
          <p className="mt-3 text-base leading-7 text-[var(--kode-muted)]">
            Scroll through the five core building blocks of Kode—or select any step directly.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.15fr] lg:items-start">
          {/* Left: Step cards (scroll triggers) */}
          <div className="space-y-4">
            {TOUR_STEPS.map((step, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`kode-press w-full rounded-[8px] border p-5 text-left ${
                      isActive
                        ? "border-[#FF5B1F] bg-[var(--kode-surface-raised)]"
                        : "border-[var(--kode-border)] bg-[var(--kode-surface)] hover:border-[#9CA3AF]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <span className="font-mono text-xs font-semibold text-[var(--kode-ember-text)]">
                        0{idx + 1}
                      </span>
                      <span className="font-mono text-xs text-[var(--kode-muted)]">
                        {step.filename}
                      </span>
                    </div>
                    <h3 className="mt-1.5 text-lg font-semibold text-[var(--kode-text)]">
                      {step.title}
                    </h3>
                    <p className="mt-1.5 text-sm leading-6 text-[var(--kode-muted)]">
                      {step.summary}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Right: Sticky dark code stage */}
          <div className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[10px] border border-[#252A34] bg-[#0B0D10] text-[#F4F5F7] shadow-[0_20px_50px_-20px_rgba(11,13,16,0.4)]">
              <div className="flex items-center justify-between border-b border-[#252A34] bg-[#14171D] px-4 py-3">
                <span className="font-mono text-xs font-medium text-white">
                  {active.filename}
                </span>
                <span className="rounded-[4px] border border-[#252A34] bg-[#0B0D10] px-2 py-0.5 font-mono text-[11px] text-[#FFC233]">
                  Expected output
                </span>
              </div>
              <pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-6 text-[#F4F5F7]">
                <code>{active.code}</code>
              </pre>
              <div className="border-t border-[#252A34] bg-[#14171D] px-5 py-3.5">
                <p className="font-mono text-[11px] uppercase tracking-wider text-[#9CA3AF]">
                  Output
                </p>
                <pre className="mt-1 font-mono text-[13px] leading-6 text-[#4ADE80]">
                  <code>{active.output}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KodeToolingScrollStory() {
  const [activeCmdIdx, setActiveCmdIdx] = useState(0);
  const [visibleLines, setVisibleLines] = useState<number>(999);
  const reduced = usePrefersReducedMotion();
  const cmdRefs = useRef<(HTMLDivElement | null)[]>([]);

  const current = RECORDED_COMMANDS[activeCmdIdx];

  const replayLines = (lineCount: number) => {
    if (reduced) {
      setVisibleLines(lineCount);
      return;
    }
    setVisibleLines(1);
  };

  useEffect(() => {
    if (reduced || visibleLines >= current.lines.length) return;
    const t = window.setTimeout(() => {
      setVisibleLines((v) => v + 1);
    }, 90);
    return () => window.clearTimeout(t);
  }, [visibleLines, current.lines.length, reduced]);

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];

    cmdRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) {
            setActiveCmdIdx(idx);
          }
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  return (
    <section
      id="tooling"
      className="border-t border-[#252A34] bg-[#0B0D10] py-20 text-[#F4F5F7]"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[#FFC233]">
            Tooling for humans &amp; coding agents
          </p>
          <h2 className="mt-2 text-3xl font-semibold tracking-tight text-white sm:text-4xl">
            Structured JSON diagnostics and offline error lookup
          </h2>
          <p className="mt-3 text-base leading-7 text-[#9CA3AF]">
            One binary ships the compiler, formatter, test runner, offline{" "}
            <code className="font-mono text-sm text-white">explain</code> database, and{" "}
            <code className="font-mono text-sm text-white">lsp</code> server.
          </p>
        </div>

        <div className="mt-10 grid gap-8 lg:grid-cols-[1fr_1.2fr] lg:items-start">
          {/* Left: Tooling steps */}
          <div className="space-y-4">
            {RECORDED_COMMANDS.map((cmd, idx) => {
              const active = idx === activeCmdIdx;
              return (
                <div
                  key={cmd.id}
                  ref={(el) => {
                    cmdRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => {
                      setActiveCmdIdx(idx);
                      replayLines(cmd.lines.length);
                    }}
                    className={`kode-press w-full rounded-[8px] border p-5 text-left ${
                      active
                        ? "border-[#FF5B1F] bg-[#14171D]"
                        : "border-[#252A34] bg-[#0B0D10] hover:border-[#4B5563]"
                    }`}
                  >
                    <code className="font-mono text-sm font-semibold text-[#FFC233]">
                      {cmd.label}
                    </code>
                    <p className="mt-1.5 text-sm leading-6 text-[#D1D5DB]">
                      {cmd.summary}
                    </p>
                  </button>
                </div>
              );
            })}

            {/* Honest TODO placeholder for real VS Code extension screenshot */}
            <div className="rounded-[8px] border border-dashed border-[#374151] bg-[#14171D]/60 p-5">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="font-mono text-xs font-semibold text-[#F4F5F7]">
                  VS Code Extension · ECOCEE.kode
                </span>
                <a
                  href="https://marketplace.visualstudio.com/items?itemName=ECOCEE.kode"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="font-mono text-xs text-[#FFC233] underline underline-offset-4"
                >
                  Marketplace →
                </a>
              </div>
              <p className="mt-2 text-xs leading-5 text-[#9CA3AF]">
                {/* TODO: capture real screenshot of ECOCEE.kode extension running in VS Code */}
                Real editor screenshot pending capture (`TODO`: add `public/kode/vscode-extension.png` once captured from VS Code running `ECOCEE.kode`).
              </p>
            </div>
          </div>

          {/* Right: Sticky recorded terminal replay */}
          <div className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[10px] border border-[#252A34] bg-[#14171D]">
              <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#252A34] bg-[#0B0D10] px-4 py-3">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-medium text-[#F4F5F7]">
                    {current.command}
                  </span>
                  <span className="rounded-[4px] border border-[#252A34] bg-[#14171D] px-2 py-0.5 font-mono text-[10px] text-[#9CA3AF]">
                    Recorded output (v0.3.12)
                  </span>
                </div>
                <button
                  type="button"
                  onClick={() => replayLines(current.lines.length)}
                  className="kode-press inline-flex min-h-[32px] items-center gap-1.5 rounded-[4px] border border-[#252A34] bg-[#14171D] px-2.5 py-1 font-mono text-xs text-[#D1D5DB] hover:border-[#FF5B1F] hover:text-white"
                >
                  <RotateCcw className="h-3 w-3" />
                  <span>Replay</span>
                </button>
              </div>
              <pre className="min-h-[260px] overflow-x-auto p-5 font-mono text-[13px] leading-6 text-[#F4F5F7]">
                <code>
                  {current.lines
                    .slice(0, reduced ? current.lines.length : visibleLines)
                    .join("\n")}
                </code>
              </pre>
            </div>
            <div className="mt-3 flex items-center justify-between text-xs text-[#9CA3AF]">
              <span>Full diagnostic database available on-site</span>
              <Link href="/kode/errors" className="text-[#FFC233] hover:underline">
                Browse all error codes →
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

