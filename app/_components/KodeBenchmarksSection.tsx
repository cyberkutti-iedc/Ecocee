"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { RotateCcw } from "lucide-react";
import type { BenchmarkMedianRow } from "../../lib/kode-repo-types";
import { usePrefersReducedMotion } from "./KodeMotionPrimitives";

export function KodeBenchmarksSection({
  rows,
  environment,
}: {
  rows: BenchmarkMedianRow[];
  environment: { key: string; value: string }[];
}) {
  // Default to loop_mod (NOT fib, since the repo notes fib is an LLVM inlining artifact)
  const defaultIdx = Math.max(
    0,
    rows.findIndex((r) => r.program.includes("loop_mod"))
  );
  const [selectedIdx, setSelectedIdx] = useState(defaultIdx);
  const [fillProgress, setFillProgress] = useState(1);
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = usePrefersReducedMotion();

  const current = rows[selectedIdx] ?? rows[0];

  const triggerReplay = () => {
    if (reduced) {
      setFillProgress(1);
      return;
    }
    setFillProgress(0);
    requestAnimationFrame(() => {
      requestAnimationFrame(() => setFillProgress(1));
    });
  };

  useEffect(() => {
    if (reduced) {
      setFillProgress(1);
      return;
    }
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === "undefined") return;

    let played = false;
    const obs = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting && !played) {
          played = true;
          triggerReplay();
          obs.disconnect();
        }
      },
      { threshold: 0.25 }
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [reduced]);

  if (!current) return null;

  const entries = [
    { label: "Kode (AOT LLVM)", ms: current.kodeMs, highlight: true },
    { label: "C (-O2)", ms: current.cMs, highlight: false },
    { label: "Go 1.27.2", ms: current.goMs, highlight: false },
    { label: "Node v24.14.0", ms: current.nodeMs, highlight: false },
    { label: "Python 3.9.6", ms: current.pythonMs, highlight: false },
  ];

  const maxMs = Math.max(...entries.map((e) => e.ms), 1);

  return (
    <section
      ref={sectionRef}
      id="benchmarks"
      className="border-t border-[var(--kode-border)] bg-[var(--kode-surface)] py-20"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
          <div className="max-w-2xl">
            <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
              Measured performance
            </p>
            <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
              Real numbers from benchmarks/report.md
            </h2>
            <p className="mt-3 text-base leading-7 text-[var(--kode-muted)]">
              Median wall-clock time across 10 runs via{" "}
              <code className="font-mono text-sm">hyperfine 2.0.0</code>. Includes{" "}
              <code className="font-mono text-sm">sieve</code> (where Kode is 2.41x slower than C
              due to bounds-checked list indexing) and notes that{" "}
              <code className="font-mono text-sm">fib</code> reflects an LLVM inlining artifact.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-3">
            <button
              type="button"
              onClick={triggerReplay}
              className="kode-press inline-flex min-h-[44px] items-center gap-2 rounded-[6px] border border-[var(--kode-border)] bg-[var(--kode-surface-raised)] px-4 text-sm font-medium text-[var(--kode-text)] hover:border-[#FF5B1F]"
            >
              <RotateCcw className="h-4 w-4" />
              <span>Replay bars</span>
            </button>
            <Link
              href="/kode/benchmarks"
              className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--kode-ember-text)] hover:underline"
            >
              Full report →
            </Link>
          </div>
        </div>

        {/* Program selector */}
        <div
          role="tablist"
          aria-label="Benchmark programs"
          className="mt-8 flex flex-wrap gap-2"
        >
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
                  triggerReplay();
                }}
                className={`kode-press min-h-[44px] rounded-[6px] border px-4 py-2 font-mono text-xs font-medium ${
                  active
                    ? "border-[#0B0D10] bg-[#0B0D10] text-white dark:border-[#FF5B1F] dark:bg-[#FF5B1F] dark:text-[#0B0D10]"
                    : "border-[var(--kode-border)] bg-[var(--kode-surface-raised)] text-[var(--kode-muted)] hover:text-[var(--kode-text)]"
                }`}
              >
                {row.program}
              </button>
            );
          })}
        </div>

        {/* Animated bar chart */}
        <div className="mt-6 rounded-[10px] border border-[#252A34] bg-[#0B0D10] p-6 text-[#F4F5F7]">
          <div className="mb-5 flex flex-wrap items-center justify-between gap-2 border-b border-[#252A34] pb-4">
            <div>
              <span className="font-mono text-sm font-semibold text-white">
                {current.program}
              </span>
              <span className="ml-3 font-mono text-xs text-[#9CA3AF]">
                lower is better (milliseconds)
              </span>
            </div>
            <span className="rounded-[4px] border border-[#252A34] bg-[#14171D] px-2.5 py-1 font-mono text-xs text-[#FFC233]">
              Kode vs C: {current.kodeVsC}
            </span>
          </div>

          <div className="space-y-4">
            {entries.map((entry) => {
              const ratio = Math.max(0.015, entry.ms / maxMs);
              const scale = fillProgress === 0 ? 0.02 : ratio;
              return (
                <div
                  key={entry.label}
                  className="grid grid-cols-[130px_1fr_78px] items-center gap-4 text-sm sm:grid-cols-[160px_1fr_92px]"
                >
                  <span
                    className={`font-mono text-xs sm:text-sm ${
                      entry.highlight ? "font-semibold text-white" : "text-[#9CA3AF]"
                    }`}
                  >
                    {entry.label}
                  </span>
                  <div className="h-7 overflow-hidden rounded-[4px] bg-[#14171D]">
                    <div
                      className={`kode-bar-fill h-full rounded-[4px] ${
                        entry.highlight ? "bg-[#FF5B1F]" : "bg-[#3F4654]"
                      }`}
                      style={{
                        transform: `scaleX(${scale})`,
                      }}
                    />
                  </div>
                  <span className="text-right font-mono text-xs font-medium tabular-nums text-[#F4F5F7] sm:text-sm">
                    {entry.ms.toLocaleString("en-US")} ms
                  </span>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full table in SSR HTML for zero-JS & SEO */}
        <details className="mt-5 rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface-raised)] p-4">
          <summary className="cursor-pointer font-mono text-xs font-semibold text-[var(--kode-text)]">
            View full median table &amp; test environment ({environment[0]?.value ?? "Darwin arm64"})
          </summary>
          <div className="mt-4 overflow-x-auto">
            <table className="w-full border-collapse text-left font-mono text-xs">
              <thead>
                <tr className="border-b border-[var(--kode-border)] text-[var(--kode-muted)]">
                  <th className="py-2 pr-4">Program</th>
                  <th className="py-2 pr-4">Kode</th>
                  <th className="py-2 pr-4">C (-O2)</th>
                  <th className="py-2 pr-4">Go</th>
                  <th className="py-2 pr-4">Node</th>
                  <th className="py-2 pr-4">Python</th>
                  <th className="py-2">Kode / C</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--kode-border)]">
                {rows.map((r) => (
                  <tr key={r.program}>
                    <td className="py-2 pr-4 font-semibold">{r.program}</td>
                    <td className="py-2 pr-4">{r.kodeMs} ms</td>
                    <td className="py-2 pr-4">{r.cMs} ms</td>
                    <td className="py-2 pr-4">{r.goMs} ms</td>
                    <td className="py-2 pr-4">{r.nodeMs} ms</td>
                    <td className="py-2 pr-4">{r.pythonMs} ms</td>
                    <td className="py-2">{r.kodeVsC}</td>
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

