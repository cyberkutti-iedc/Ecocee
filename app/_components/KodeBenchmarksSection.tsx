"use client";

import React, { useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion } from "framer-motion";
import { RotateCcw } from "lucide-react";
import type { BenchmarkMedianRow } from "../../lib/kode-repo-types";
import { KODE_MOTION } from "../../lib/kode-motion";

export function KodeBenchmarksSection({
  rows,
  environment,
}: {
  rows: BenchmarkMedianRow[];
  environment: { key: string; value: string }[];
}) {
  // Default to loop_mod (NOT fib, since benchmarks/report.md notes fib is an inlining artifact)
  const defaultIdx = Math.max(
    0,
    rows.findIndex((r) => r.program.includes("loop_mod"))
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [animKey, setAnimKey] = useState(0);
  const reduced = useReducedMotion();

  const current = rows[selectedIdx] ?? rows[0];
  if (!current) return null;

  const entries = [
    { label: "Kode (AOT LLVM)", ms: current.kodeMs, color: "var(--kode-violet)" },
    { label: "C (-O2)", ms: current.cMs, color: "#F8F6FF" },
    { label: "Go 1.27.2", ms: current.goMs, color: "var(--kode-violet-soft)" },
    { label: "Node v24.14.0", ms: current.nodeMs, color: "#6D5CAE" },
    { label: "Python 3.9.6", ms: current.pythonMs, color: "var(--kode-purple)" },
  ];

  const maxMs = Math.max(...entries.map((e) => e.ms), 1);

  return (
    <section id="benchmarks" className="kode-surface-ink py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className="kode-section-h2 font-bold text-[#F8F6FF]"
              style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
            >
              Benchmarks, including the slow ones.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.65] text-[var(--kode-purple-soft)]">
              Median wall-clock time via{" "}
              <code className="font-mono text-sm text-[#F8F6FF]">hyperfine 2.0.0</code> on Darwin
              27.2.0 / arm64. <code className="font-mono text-sm">sieve</code> is 2.41× slower than
              C; <code className="font-mono text-sm">fib</code> is an LLVM inlining artifact and not
              a general language comparison.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={() => setAnimKey((k) => k + 1)}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-4 font-mono text-xs font-medium text-[#F8F6FF] hover:border-[var(--kode-violet)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay bars</span>
            </button>
            <Link
              href="/kode/benchmarks"
              className="inline-flex min-h-[44px] items-center text-sm font-semibold text-[var(--kode-violet-soft)] hover:underline"
            >
              Full report →
            </Link>
          </div>
        </div>

        {/* Program selector */}
        <div role="tablist" aria-label="Benchmark programs" className="mt-8 flex flex-wrap gap-2">
          {rows.map((row, idx) => {
            const active = idx === selectedIdx;
            return (
              <button
                key={row.program}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setSelectedIdx(idx);
                  setAnimKey((k) => k + 1);
                }}
                className={`relative min-h-[44px] rounded-[8px] border px-4 py-2 font-mono text-xs font-semibold ${
                  active
                    ? "border-[var(--kode-violet)] text-white"
                    : "border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] text-[var(--kode-muted-ink)] hover:text-[#F8F6FF]"
                }`}
              >
                {active && (
                  <motion.span
                    layoutId="bench-program-pill"
                    transition={KODE_MOTION.spring.snappy}
                    className="absolute inset-0 rounded-[7px] bg-[var(--kode-violet)]"
                  />
                )}
                <span className="relative z-10">{row.program}</span>
              </button>
            );
          })}
        </div>

        {/* Animated bars */}
        <div className="mt-6 rounded-[14px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] p-6 sm:p-8">
          <div className="mb-6 flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kode-border-ink)] pb-4">
            <span className="font-mono text-base font-semibold text-[#F8F6FF]">
              {current.program} (median ms, lower is better)
            </span>
            <span className="rounded-[6px] bg-[var(--kode-ink)] px-3 py-1 font-mono text-xs font-semibold text-[var(--kode-violet-soft)]">
              Kode / C: {current.kodeVsC}
            </span>
          </div>

          <div key={animKey} className="space-y-4">
            {entries.map((entry) => {
              const ratio = Math.max(0.015, entry.ms / maxMs);
              return (
                <div
                  key={entry.label}
                  className="grid grid-cols-[128px_1fr_80px] items-center gap-4 sm:grid-cols-[160px_1fr_96px]"
                >
                  <span className="font-mono text-xs text-[var(--kode-purple-soft)] sm:text-sm">
                    {entry.label}
                  </span>
                  <div className="h-8 overflow-hidden rounded-[6px] bg-[var(--kode-ink)]">
                    <motion.div
                      className="h-full origin-left rounded-[6px]"
                      style={{ backgroundColor: entry.color }}
                      initial={reduced ? { scaleX: ratio } : { scaleX: 0.02 }}
                      whileInView={{ scaleX: ratio }}
                      viewport={{ once: true, amount: 0.2 }}
                      transition={
                        reduced
                          ? { duration: 0 }
                          : { duration: 0.55, ease: KODE_MOTION.easing.decelerate }
                      }
                    />
                  </div>
                  <span className="text-right font-mono text-xs font-semibold tabular-nums text-[#F8F6FF] sm:text-sm">
                    {entry.ms.toLocaleString("en-US")} ms
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full SSR table */}
        <details className="mt-5 rounded-[10px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] p-4">
          <summary className="cursor-pointer font-mono text-xs font-semibold text-[#F8F6FF]">
            Full median table &amp; environment ({environment[0]?.value ?? "Darwin arm64"})
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--kode-border-ink)] text-[var(--kode-muted-ink)]">
                  <th className="py-2 pr-4">Program</th>
                  <th className="py-2 pr-4">Kode</th>
                  <th className="py-2 pr-4">C (-O2)</th>
                  <th className="py-2 pr-4">Go</th>
                  <th className="py-2 pr-4">Node</th>
                  <th className="py-2 pr-4">Python</th>
                  <th className="py-2">Kode / C</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--kode-border-ink)] text-[#F8F6FF]">
                {rows.map((r) => (
                  <tr key={r.program}>
                    <td className="py-2 pr-4 font-semibold">{r.program}</td>
                    <td className="py-2 pr-4">{r.kodeMs} ms</td>
                    <td className="py-2 pr-4">{r.cMs} ms</td>
                    <td className="py-2 pr-4">{r.goMs} ms</td>
                    <td className="py-2 pr-4">{r.nodeMs} ms</td>
                    <td className="py-2 pr-4">{r.pythonMs} ms</td>
                    <td className="py-2 text-[var(--kode-violet-soft)]">{r.kodeVsC}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </details>
      </div>
    </section>
  );
}
