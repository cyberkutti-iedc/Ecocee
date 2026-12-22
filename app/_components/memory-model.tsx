"use client";

import { useState } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { motion, useReducedMotion } from "framer-motion";
import { Minus, Plus, Trash2 } from "lucide-react";

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

type Obj = { id: number; name: string; count: number; freed: boolean };

const INITIAL: Obj[] = [
  { id: 1, name: "User", count: 1, freed: false },
  { id: 2, name: "Channel<int>", count: 2, freed: false },
  { id: 3, name: "Response", count: 1, freed: false },
];

export function MemoryModel() {
  const prefersReduced = useReducedMotion();
  const [objects, setObjects] = useState<Obj[]>(INITIAL);
  const [nextId, setNextId] = useState(4);

  const adjust = (id: number, delta: number) => {
    setObjects((prev) =>
      prev.map((o) => {
        if (o.id !== id || o.freed) return o;
        const next = Math.max(0, o.count + delta);
        return { ...o, count: next, freed: next === 0 };
      })
    );
  };

  const add = () => {
    setObjects((prev) => [
      ...prev,
      { id: nextId, name: `Value ${nextId}`, count: 1, freed: false },
    ]);
    setNextId((n) => n + 1);
  };

  const reset = () => {
    setObjects(INITIAL);
    setNextId(4);
  };

  return (
    <section
      id="memory"
      aria-labelledby="memory-t"
      className={`${sans.className} scroll-mt-16 border-b border-[#1E0A33]/10 bg-[#F9F6FC] py-16 text-[#1E0A33] dark:border-[#F4ECFC]/10 dark:bg-[#190A2B] dark:text-[#F4ECFC] lg:py-24`}
    >
      <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
        <div className="max-w-3xl">
          <span className={`${mono.className} block text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
            Memory model
          </span>
          <h2 id="memory-t" className="mt-3 text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.03em]">
            Reference counted.{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">
              No garbage collector.
            </span>
          </h2>
          <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#5B4378] dark:text-[#BBA6D4] sm:text-[17px]">
            Every value carries a reference count. When the count reaches zero the
            value is freed at once. Adjust the counts below to see deterministic
            cleanup. (`weak` class fields, ADR 0038, let you break cycles; unbroken strong cycles still leak, because there is no cycle collector.)
          </p>
        </div>

        <div className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          {objects.map((o) => (
            <motion.div
              key={o.id}
              layout={!prefersReduced}
              className={`rounded-[4px] border p-5 transition-colors ${
                o.freed
                  ? "border-[#FF6F83]/40 bg-[#FF6F83]/5 text-[#5B4378] dark:text-[#BBA6D4]"
                  : "border-[#1E0A33]/12 bg-white text-[#1E0A33] dark:border-[#F4ECFC]/12 dark:bg-[#1B0B2E] dark:text-[#F4ECFC]"
              }`}
            >
              <div className="flex items-center justify-between">
                <span className="text-sm font-semibold tracking-tight">{o.name}</span>
                {o.freed && (
                  <span className={`${mono.className} inline-flex items-center gap-1 text-[11px] font-semibold text-[#FF6F83]`}>
                    <Trash2 className="h-3 w-3" /> freed
                  </span>
                )}
              </div>
              <div className="mt-4 flex items-center justify-between">
                <span className={`${mono.className} text-xs text-[#5B4378] dark:text-[#BBA6D4]`}>
                  ref count
                </span>
                <div className="flex items-center gap-2">
                  <button
                    type="button"
                    onClick={() => adjust(o.id, -1)}
                    disabled={o.freed}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#1E0A33]/15 text-[#5B4378] transition-colors hover:border-[#7B2FBE] disabled:opacity-40 dark:border-[#F4ECFC]/15 dark:text-[#BBA6D4]"
                    aria-label={`Decrease ref count for ${o.name}`}
                  >
                    <Minus className="h-3.5 w-3.5" />
                  </button>
                  <span className={`${mono.className} w-6 text-center text-lg font-semibold ${o.freed ? "text-[#FF6F83]" : "text-[#7B2FBE] dark:text-[#F5A623]"}`}>
                    {o.count}
                  </span>
                  <button
                    type="button"
                    onClick={() => adjust(o.id, 1)}
                    disabled={o.freed}
                    className="inline-flex h-7 w-7 items-center justify-center rounded-[3px] border border-[#1E0A33]/15 text-[#5B4378] transition-colors hover:border-[#7B2FBE] disabled:opacity-40 dark:border-[#F4ECFC]/15 dark:text-[#BBA6D4]"
                    aria-label={`Increase ref count for ${o.name}`}
                  >
                    <Plus className="h-3.5 w-3.5" />
                  </button>
                </div>
              </div>
            </motion.div>
          ))}
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          <button
            type="button"
            onClick={add}
            className="inline-flex items-center gap-2 rounded-[3px] bg-[#1E0A33] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F] dark:hover:bg-white"
          >
            <Plus className="h-4 w-4" /> New value
          </button>
          <button
            type="button"
            onClick={reset}
            className="inline-flex items-center gap-2 rounded-[3px] border border-[#1E0A33]/20 px-5 py-2.5 text-sm font-medium transition-colors hover:bg-[#1E0A33]/5 dark:border-[#F4ECFC]/25 dark:hover:bg-white/5"
          >
            Reset
          </button>
        </div>
      </div>
    </section>
  );
}
