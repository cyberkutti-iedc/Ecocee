"use client";

import React, { useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { KODE_MOTION } from "../../lib/kode-motion";

export interface BreakItMutation {
  id: string;
  label: string;
  summary: string;
  filename: string;
  code: string;
  textCheck: { exitCode: number; stdout: string; stderr: string };
  jsonCheck: { exitCode: number; stdout: string; stderr: string };
  runValid: { exitCode: number; stdout: string; stderr: string } | null;
}

export function KodeBreakIt({
  mutations,
  capturedWith,
}: {
  mutations: BreakItMutation[];
  capturedWith: string;
}) {
  const [selectedId, setSelectedId] = useState(mutations[1]?.id ?? mutations[0]?.id ?? "valid");
  const [format, setFormat] = useState<"human" | "json">("human");
  const reduced = useReducedMotion();

  const current = mutations.find((m) => m.id === selectedId) ?? mutations[0];
  if (!current) return null;

  const outputText =
    format === "json"
      ? current.jsonCheck.stdout || current.jsonCheck.stderr || "[] (0 diagnostics)"
      : current.textCheck.stderr ||
        current.textCheck.stdout ||
        (current.runValid ? `$ kode run app.kode\n${current.runValid.stdout}` : "exit 0 (no errors)");

  return (
    <section id="break-it" className="bg-[#FFC233] py-24 text-[#0B0D10] sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className="kode-section-h2 font-bold text-[#0B0D10]"
              style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
            >
              Break it on purpose.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.65] text-[#1C1917]">
              Toggle real mutations of a Kode program below. Every output is recorded directly from{" "}
              <code className="font-mono text-sm font-semibold">{capturedWith}</code>—not simulated
              in the browser.
            </p>
          </div>

          <div className="inline-flex rounded-[8px] border border-[#0B0D10] bg-[#FAF7F2] p-1">
            {(["human", "json"] as const).map((mode) => {
              const active = format === mode;
              return (
                <button
                  key={mode}
                  type="button"
                  onClick={() => setFormat(mode)}
                  className={`relative min-h-[40px] rounded-[6px] px-4 font-mono text-xs font-semibold ${
                    active ? "text-[#FAF7F2]" : "text-[#0B0D10]"
                  }`}
                >
                  {active && (
                    <motion.span
                      layoutId="breakit-format-pill"
                      transition={KODE_MOTION.spring.snappy}
                      className="absolute inset-0 rounded-[6px] bg-[#0B0D10]"
                    />
                  )}
                  <span className="relative z-10">
                    {mode === "human" ? "kode check" : "kode check --format=json"}
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* Mutation toggles */}
        <div className="mt-8 flex flex-wrap gap-2.5">
          {mutations.map((m) => {
            const active = m.id === current.id;
            return (
              <motion.button
                key={m.id}
                type="button"
                whileTap={reduced ? undefined : { scale: 0.97 }}
                transition={KODE_MOTION.spring.press}
                onClick={() => setSelectedId(m.id)}
                className={`min-h-[44px] rounded-[8px] border px-4 py-2 text-sm font-semibold transition-colors ${
                  active
                    ? "border-[#0B0D10] bg-[#0B0D10] text-[#FAF7F2]"
                    : "border-[#0B0D10]/30 bg-[#FAF7F2] text-[#0B0D10] hover:border-[#0B0D10]"
                }`}
              >
                {m.label}
              </motion.button>
            );
          })}
        </div>

        {/* Code + Recorded compiler output */}
        <div className="mt-6 grid gap-5 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[12px] border border-[#0B0D10] bg-[#0B0D10] text-[#FAF7F2]">
            <div className="flex items-center justify-between border-b border-[#292524] px-4 py-3 font-mono text-xs text-[#A8A29E]">
              <span>app.kode</span>
              <span>{current.summary}</span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13.5px] leading-6">
              <code>{current.code}</code>
            </pre>
          </div>

          <div className="overflow-hidden rounded-[12px] border border-[#0B0D10] bg-[#1C1917] text-[#FAF7F2]">
            <div className="flex items-center justify-between border-b border-[#292524] bg-[#0B0D10] px-4 py-3 font-mono text-xs">
              <span className="text-[#FFC233]">
                Recorded output ({capturedWith})
              </span>
              <span
                className={
                  current.jsonCheck.exitCode === 0 ? "text-[#4ADE80]" : "text-[#FF5B1F]"
                }
              >
                exit {current.jsonCheck.exitCode}
              </span>
            </div>
            <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 whitespace-pre-wrap break-words">
              <code>{outputText}</code>
            </pre>
          </div>
        </div>
      </div>
    </section>
  );
}

