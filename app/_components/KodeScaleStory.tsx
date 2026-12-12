"use client";

import React, { useRef } from "react";
import { motion, useReducedMotion, useScroll, useTransform } from "framer-motion";

interface MemoryBar {
  name: string;
  kb: number;
  label: string;
  color: string;
  textColor: string;
}

// Verbatim peak RSS from benchmarks/report.md (loop_mod)
const PEAK_MEMORY: MemoryBar[] = [
  { name: "Kode", kb: 1776, label: "1,776 KB (~1.7 MB)", color: "var(--kode-violet)", textColor: "#FFFFFF" },
  { name: "C (-O2)", kb: 1696, label: "1,696 KB (~1.7 MB)", color: "#F8F6FF", textColor: "#0E0A1F" },
  { name: "Go 1.27.2", kb: 4336, label: "4,336 KB (~4.2 MB)", color: "var(--kode-violet-soft)", textColor: "#0E0A1F" },
  { name: "Python 3.9.6", kb: 8656, label: "8,656 KB (~8.5 MB)", color: "#6D5CAE", textColor: "#FFFFFF" },
  { name: "Node v24.14.0", kb: 48480, label: "48,480 KB (~47.3 MB)", color: "var(--kode-purple)", textColor: "#FFFFFF" },
];

export function KodeScaleStory() {
  const sectionRef = useRef<HTMLElement | null>(null);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ["start end", "end start"],
  });

  const maxKb = 48480;
  const growProgress = useTransform(scrollYProgress, [0.15, 0.55], [0.15, 1]);

  return (
    <section
      ref={sectionRef}
      id="footprint"
      className="kode-surface-ink py-24 sm:py-32"
    >
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="grid gap-12 lg:grid-cols-[0.9fr_1.1fr] lg:items-start">
          <div className="lg:sticky lg:top-28">
            <h2
              className="kode-section-h2 font-bold text-[#F8F6FF]"
              style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
            >
              1.7 MB peak memory.
              <br />
              <span className="text-[var(--kode-violet-soft)]">Not 47 MB.</span>
            </h2>
            <p className="mt-5 text-[17px] leading-[1.65] text-[var(--kode-purple-soft)]">
              Measured as child high-water mark via{" "}
              <code className="font-mono text-sm text-[#F8F6FF]">/usr/bin/time -l</code> on the{" "}
              <code className="font-mono text-sm text-[#F8F6FF]">loop_mod</code> benchmark in{" "}
              <code className="font-mono text-sm text-[#F8F6FF]">benchmarks/report.md</code>.
              Because Kode compiles straight to native code with reference counting, there is no
              VM heap or garbage-collector runtime sitting beside your program.
            </p>
          </div>

          <div className="space-y-4">
            {PEAK_MEMORY.map((item) => {
              const targetRatio = Math.max(0.04, item.kb / maxKb);
              return (
                <div
                  key={item.name}
                  className="rounded-[12px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] p-5"
                >
                  <div className="flex items-baseline justify-between gap-4">
                    <span className="text-base font-semibold text-[#F8F6FF]">{item.name}</span>
                    <span className="font-mono text-sm tabular-nums text-[var(--kode-violet-soft)]">
                      {item.label}
                    </span>
                  </div>
                  <div className="mt-3 h-9 overflow-hidden rounded-[6px] bg-[var(--kode-ink)]">
                    <motion.div
                      className="flex h-full items-center px-3 font-mono text-xs font-semibold origin-left"
                      style={{
                        backgroundColor: item.color,
                        color: item.textColor,
                        width: `${Math.round(targetRatio * 100)}%`,
                        scaleX: reduced ? 1 : growProgress,
                      }}
                    >
                      {item.kb <= 4500 ? "" : `${Math.round((item.kb / 1776) * 10) / 10}× Kode`}
                    </motion.div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
