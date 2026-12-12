"use client";

import React, { useRef, useState } from "react";
import {
  motion,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
} from "framer-motion";
import { KODE_MOTION } from "../../lib/kode-motion";

interface StageInfo {
  id: string;
  label: string;
  crate: string;
  summary: string;
  code: string;
  badge: string;
}

const STAGES: StageInfo[] = [
  {
    id: "source",
    label: "Source",
    crate: "examples/basics/hello.kode",
    summary: "Top-level statements execute directly without a main() wrapper.",
    code: `// examples/basics/hello.kode\nprint("hello, world")`,
    badge: "39 bytes source",
  },
  {
    id: "sema",
    label: "Type Checker",
    crate: "kode-sema",
    summary: "Checks static types, optional narrowing, and emits E0xxx diagnostics.",
    code: `kode check examples/basics/hello.kode\n-> 0 diagnostics`,
    badge: "Static · No implicit casts",
  },
  {
    id: "mir",
    label: "MIR + RC",
    crate: "kode-mir",
    summary: "Lowers AST to CFG and runs cross-block ownership verification for RC.",
    code: `bb0:\n  call kode_print_str("hello, world")\n  return`,
    badge: "Reference counted · No GC",
  },
  {
    id: "llvm",
    label: "LLVM IR",
    crate: "kode-llvm",
    summary: "Generates target machine code and links the runtime archive (ABI 0006).",
    code: `define i32 @main(i32 %argc, ptr %argv) {\n  call void @kode_print_str(ptr @.str)\n  ret i32 0\n}`,
    badge: "AOT LLVM · ABI 0006",
  },
  {
    id: "binary",
    label: "Native Binary",
    crate: "kode-link",
    summary: "Outputs one standalone native executable measured in benchmarks/report.md.",
    code: `$ kode build --release examples/basics/hello.kode\n$ ./hello\nhello, world`,
    badge: "295 KB (301,928 B)",
  },
];

export function KodeHeroStage() {
  const containerRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const [manualIdx, setManualIdx] = useState<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start end", "end start"],
  });

  const smoothProgress = useSpring(scrollYProgress, KODE_MOTION.spring.stage);
  const scaleTransform = useTransform(smoothProgress, [0.1, 0.75], [1, 0.94]);
  const barProgress = useTransform(smoothProgress, [0.1, 0.7], [0.18, 1]);

  const [scrollStageIdx, setScrollStageIdx] = useState(0);

  React.useEffect(() => {
    if (reduced || manualIdx !== null) return;
    return scrollYProgress.on("change", (v) => {
      if (v < 0.28) setScrollStageIdx(0);
      else if (v < 0.4) setScrollStageIdx(1);
      else if (v < 0.52) setScrollStageIdx(2);
      else if (v < 0.64) setScrollStageIdx(3);
      else setScrollStageIdx(4);
    });
  }, [scrollYProgress, reduced, manualIdx]);

  const activeIdx = reduced ? 4 : manualIdx ?? scrollStageIdx;
  const active = STAGES[activeIdx];

  return (
    <div ref={containerRef} className="mt-12">
      <motion.div
        style={reduced ? undefined : { scale: scaleTransform }}
        className="overflow-hidden rounded-[16px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)] text-[#F8F6FF] shadow-[0_30px_80px_-24px_rgba(14,10,31,0.5)]"
      >
        {/* Stage header */}
        <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kode-border-ink)] px-5 py-4 sm:px-7">
          <p className="text-sm font-medium text-[#F8F6FF]">
            How <code className="font-mono text-[var(--kode-violet-soft)]">kode build --release</code>{" "}
            compresses source into one native binary
          </p>
          <span className="font-mono text-xs text-[var(--kode-muted-ink)]">
            Scroll to step through stages or select one
          </span>
        </div>

        {/* Interactive stage selector */}
        <div
          role="tablist"
          aria-label="Kode compilation stages"
          className="grid grid-cols-2 border-b border-[var(--kode-border-ink)] sm:grid-cols-5"
        >
          {STAGES.map((stage, idx) => {
            const isSelected = idx === activeIdx;
            return (
              <button
                key={stage.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => setManualIdx(idx)}
                className={`relative min-h-[56px] border-b border-[var(--kode-border-ink)] px-4 py-3 text-left transition-colors sm:border-b-0 sm:border-r last:border-r-0 ${
                  isSelected
                    ? "bg-[var(--kode-ink-raised)]"
                    : "bg-[var(--kode-ink)] hover:bg-[var(--kode-ink-raised)]/60"
                }`}
              >
                <span className="block font-mono text-xs text-[var(--kode-muted-ink)]">
                  {stage.crate}
                </span>
                <span
                  className={`mt-0.5 block text-sm font-semibold ${
                    isSelected ? "text-[var(--kode-violet-soft)]" : "text-[#F8F6FF]"
                  }`}
                >
                  {stage.label}
                </span>
                {isSelected && (
                  <motion.span
                    layoutId="kode-pipeline-underline"
                    transition={KODE_MOTION.spring.snappy}
                    className="absolute inset-x-0 bottom-0 h-[3px] bg-[var(--kode-violet)]"
                  />
                )}
              </button>
            );
          })}
        </div>

        {/* Scroll-linked compression bar */}
        <div className="h-[3px] w-full bg-[var(--kode-ink-raised)]">
          <motion.div
            className="h-full origin-left bg-[var(--kode-violet)]"
            style={reduced ? { scaleX: 1 } : { scaleX: barProgress }}
          />
        </div>

        {/* Active stage artifact */}
        <div className="grid gap-6 p-6 sm:p-8 lg:grid-cols-[1fr_1.25fr] lg:items-center">
          <div>
            <span className="inline-flex items-center rounded-[6px] bg-[var(--kode-violet)] px-3 py-1 font-mono text-xs font-semibold text-white">
              {active.badge}
            </span>
            <h2 className="mt-4 text-2xl font-semibold tracking-tight text-[#F8F6FF] sm:text-3xl">
              {active.label}
            </h2>
            <p className="mt-2.5 text-base leading-7 text-[var(--kode-purple-soft)]">
              {active.summary}
            </p>
            <div className="mt-5 flex items-baseline gap-3 border-t border-[var(--kode-border-ink)] pt-4">
              <span className="font-mono text-2xl font-bold tabular-nums text-[var(--kode-violet-soft)]">
                295 KB
              </span>
              <span className="font-mono text-xs text-[var(--kode-muted-ink)]">
                (301,928 bytes measured on Darwin arm64 in benchmarks/report.md)
              </span>
            </div>
          </div>

          <div className="overflow-hidden rounded-[10px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)]">
            <div className="flex items-center justify-between border-b border-[var(--kode-border-ink)] bg-[var(--kode-ink)] px-4 py-2.5 font-mono text-xs text-[var(--kode-muted-ink)]">
              <span>{active.crate}</span>
              <span className="text-[var(--kode-violet-soft)]">Pipeline walkthrough</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-6 text-[#F8F6FF]">
              <code>{active.code}</code>
            </pre>
          </div>
        </div>
      </motion.div>
    </div>
  );
}
