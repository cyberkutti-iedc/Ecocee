"use client";

import { useEffect, useState } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import {
  ArrowRight,
  Braces,
  Boxes,
  Cpu,
  FileCode2,
  Layers,
  ScanText,
  ShieldCheck,
} from "lucide-react";

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B2FBE]";

type Stage = {
  id: string;
  label: string;
  short: string;
  icon: typeof FileCode2;
  input: string;
  output: string;
  detail: string;
};

const STAGES: Stage[] = [
  {
    id: "source",
    label: "Source",
    short: ".kode",
    icon: FileCode2,
    input: "hello.kode",
    output: "UTF-8 text",
    detail:
      "A single .kode file with clean, Python-like syntax. Parsed as UTF-8; non-UTF-8 bytes become a usage error (exit 2) instead of crashing the compiler.",
  },
  {
    id: "lexer",
    label: "Lexer",
    short: "tokens",
    icon: ScanText,
    input: "source text",
    output: "token stream",
    detail:
      "Breaks source into tokens: keywords, identifiers, literals, operators. Tracks spans so every diagnostic points at the exact location.",
  },
  {
    id: "parser",
    label: "Parser",
    short: "AST",
    icon: Braces,
    input: "tokens",
    output: "abstract syntax tree",
    detail:
      "Builds an AST from the token stream. Enforces structure: functions, classes, optionals, collections, tasks, channels, and HTTP routes.",
  },
  {
    id: "types",
    label: "Type Checker",
    short: "typed AST",
    icon: ShieldCheck,
    input: "AST",
    output: "typed AST + errors",
    detail:
      "Statically checks types before code runs. Every failure carries a stable error code (E0xxx) you can look up with kode explain. 98 documented codes.",
  },
  {
    id: "mir",
    label: "MIR",
    short: "mid-level IR",
    icon: Layers,
    input: "typed AST",
    output: "MIR + ownership",
    detail:
      "Lowers to a mid-level IR. A cross-block ownership verifier checks reference-counted memory and ABI contracts (Runtime ABI 0006).",
  },
  {
    id: "llvm",
    label: "LLVM",
    short: "LLVM IR",
    icon: Cpu,
    input: "MIR",
    output: "LLVM IR / native",
    detail:
      "Hands off to LLVM for optimization and code generation. Runs near C speed on tight loops; Kode inlines one recursive step in fib(38).",
  },
  {
    id: "binary",
    label: "Binary",
    short: "~295 KB",
    icon: Boxes,
    input: "object code",
    output: "single executable",
    detail:
      "Links to one standalone native executable. No virtual machine, no interpreter, no garbage collector. ~295 KB stripped, ~1.76 MB peak RSS.",
  },
];

export function Pipeline() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  const [activeId, setActiveId] = useState(STAGES[0].id);

  useEffect(() => setMounted(true), []);

  const active = STAGES.find((s) => s.id === activeId) ?? STAGES[0];

  return (
    <section
      id="pipeline"
      aria-labelledby="pipeline-t"
      className={`${sans.className} scroll-mt-16 border-b border-[#1E0A33]/10 bg-white py-16 text-[#1E0A33] dark:border-[#F4ECFC]/10 dark:bg-[#12081F] dark:text-[#F4ECFC] lg:py-24`}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <span className={`${mono.className} block text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
            Compiler pipeline
          </span>
          <h2 id="pipeline-t" className="mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.03em]">
            From .kode to a native binary.{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">
              Every stage is real.
            </span>
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5B4378] dark:text-[#BBA6D4] sm:text-[17px]">
            Kode is ahead-of-time compiled. Click a stage to see what goes in, what
            comes out, and what the compiler checks along the way.
          </p>
        </div>

        {/* Stage rail */}
        <div className="mt-10 overflow-x-auto">
          <ol
            role="tablist"
            aria-label="Compiler stages"
            className="flex min-w-max items-stretch gap-2 sm:gap-3"
          >
            {STAGES.map((stage, idx) => {
              const Icon = stage.icon;
              const isActive = stage.id === activeId;
              return (
                <li key={stage.id} className="flex items-center">
                  <motion.button
                    type="button"
                    role="tab"
                    aria-selected={isActive}
                    onClick={() => setActiveId(stage.id)}
                    whileTap={prefersReduced ? undefined : { scale: 0.97 }}
                    transition={{ type: "spring", stiffness: 520, damping: 28 }}
                    className={`relative flex h-full min-w-[124px] flex-col items-start gap-2 rounded-[4px] border px-4 py-3 text-left transition-colors ${focus} ${
                      isActive
                        ? "border-[#7B2FBE] bg-[#7B2FBE]/5 text-[#1E0A33] dark:border-[#F5A623] dark:bg-[#F5A623]/10 dark:text-[#F4ECFC]"
                        : "border-[#1E0A33]/12 bg-white text-[#5B4378] hover:border-[#7B2FBE]/40 dark:border-[#F4ECFC]/12 dark:bg-[#1B0B2E] dark:text-[#BBA6D4]"
                    }`}
                  >
                    <div className="flex items-center gap-2">
                      <Icon className="h-4 w-4" aria-hidden="true" />
                      <span className={`${mono.className} text-[10px] font-semibold uppercase tracking-wider`}>
                        {String(idx + 1).padStart(2, "0")}
                      </span>
                    </div>
                    <span className="text-sm font-semibold tracking-tight">
                      {stage.label}
                    </span>
                    <span className={`${mono.className} text-[11px] opacity-70`}>
                      {stage.short}
                    </span>
                  </motion.button>
                  {idx < STAGES.length - 1 && (
                    <ArrowRight
                      className="mx-1 h-4 w-4 shrink-0 text-[#1E0A33]/25 dark:text-[#F4ECFC]/25"
                      aria-hidden="true"
                    />
                  )}
                </li>
              );
            })}
          </ol>
        </div>

        {/* Detail panel */}
        <div className="mt-8">
          {mounted ? (
            <AnimatePresence mode="wait" initial={false}>
              <motion.div
                key={active.id}
                initial={prefersReduced ? false : { opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={prefersReduced ? undefined : { opacity: 0, y: -8 }}
                transition={{ type: "spring", stiffness: 460, damping: 32, mass: 0.8 }}
                className="grid gap-6 rounded-[4px] border border-[#1E0A33]/12 bg-[#F9F6FC] p-6 dark:border-[#F4ECFC]/12 dark:bg-[#1B0B2E] lg:grid-cols-[1fr_1.2fr] lg:p-8"
              >
              <div>
                <h3 className="text-lg font-semibold tracking-tight">
                  {active.label}
                </h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                  {active.detail}
                </p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[4px] border border-[#1E0A33]/10 bg-white p-4 dark:border-[#F4ECFC]/10 dark:bg-[#12081F]">
                  <span className={`${mono.className} text-[10px] font-semibold uppercase tracking-wider text-[#5B4378] dark:text-[#BBA6D4]`}>
                    Input
                  </span>
                  <p className={`${mono.className} mt-2 text-sm font-medium text-[#1E0A33] dark:text-[#F4ECFC]`}>
                    {active.input}
                  </p>
                </div>
                <div className="rounded-[4px] border border-[#1E0A33]/10 bg-white p-4 dark:border-[#F4ECFC]/10 dark:bg-[#12081F]">
                  <span className={`${mono.className} text-[10px] font-semibold uppercase tracking-wider text-[#5B4378] dark:text-[#BBA6D4]`}>
                    Output
                  </span>
                  <p className={`${mono.className} mt-2 text-sm font-medium text-[#7B2FBE] dark:text-[#F5A623]`}>
                    {active.output}
                  </p>
                </div>
              </div>
            </motion.div>
          </AnimatePresence>
          ) : (
            <div className="grid gap-6 rounded-[4px] border border-[#1E0A33]/12 bg-[#F9F6FC] p-6 dark:border-[#F4ECFC]/12 dark:bg-[#1B0B2E] lg:grid-cols-[1fr_1.2fr] lg:p-8">
              <div>
                <h3 className="text-lg font-semibold tracking-tight">{active.label}</h3>
                <p className="mt-3 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">{active.detail}</p>
              </div>
              <div className="grid gap-3 sm:grid-cols-2">
                <div className="rounded-[4px] border border-[#1E0A33]/10 bg-white p-4 dark:border-[#F4ECFC]/10 dark:bg-[#12081F]">
                  <span className={`${mono.className} text-[10px] font-semibold uppercase tracking-wider text-[#5B4378] dark:text-[#BBA6D4]`}>Input</span>
                  <p className={`${mono.className} mt-2 text-sm font-medium text-[#1E0A33] dark:text-[#F4ECFC]`}>{active.input}</p>
                </div>
                <div className="rounded-[4px] border border-[#1E0A33]/10 bg-white p-4 dark:border-[#F4ECFC]/10 dark:bg-[#12081F]">
                  <span className={`${mono.className} text-[10px] font-semibold uppercase tracking-wider text-[#5B4378] dark:text-[#BBA6D4]`}>Output</span>
                  <p className={`${mono.className} mt-2 text-sm font-medium text-[#7B2FBE] dark:text-[#F5A623]`}>{active.output}</p>
                </div>
              </div>
            </div>
          )}
        </div>
      </div>
    </section>
  );
}
