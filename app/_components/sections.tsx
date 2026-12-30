"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState, type ReactNode } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { AnimatePresence, motion, useReducedMotion } from "framer-motion";
import { ArrowUpDown, Minus, Plus, RotateCcw, X } from "lucide-react";
import { CodeTabs, Copy } from "./client";
import { trackGithubClick } from "@/lib/analytics";
import { ChristmasFooterBanner, HolidayReleaseSection } from "@/components/christmas/ChristmasAccents";
import {
  MagneticWrap,
  MorphIcon,
  NumberCounter,
  SPRING_PRESS,
  SPRING_SNAPPY,
  SpotlightCell,
} from "./motion-primitives";

/**
 * Kode landing page sections below hero.tsx.
 * Updated for Kode v0.3.18 (beta, ABI 0006, Apache-2.0) with beginner tour,
 * benchmarks, v0.3.18 downloads, incremental caching, std/prop, and links to /kode/guide.
 */

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH = "https://github.com/ecocee/Kode";
const DOC = `${GH}/blob/main/docs`;
const VERSION = "0.3.18";

const wrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10";
const h2 = "text-[clamp(1.9rem,3.6vw,2.75rem)] font-medium leading-[1.12] tracking-[-0.03em]";
const lead = "mt-4 max-w-2xl text-base leading-relaxed text-[#5B4378] dark:text-[#BBA6D4] sm:text-[17px]";
const muted = "text-[#5B4378] dark:text-[#BBA6D4]";
const eyebrow = `${mono.className} block text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`;
const link =
  "font-medium underline decoration-[#7B2FBE]/50 decoration-1 underline-offset-4 transition-colors hover:text-[#7B2FBE] dark:decoration-[#C58BF2]/50 dark:hover:text-[#C58BF2]";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B2FBE] dark:focus-visible:outline-[#C58BF2]";
const btnDark = `inline-flex items-center gap-2 rounded-[3px] bg-[#1E0A33] px-6 py-3 text-sm font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F] dark:hover:bg-white ${focus}`;
const btnLine = `inline-flex items-center gap-2 rounded-[3px] border border-[#1E0A33]/20 px-6 py-[11px] text-sm font-medium transition-colors hover:bg-[#1E0A33]/5 dark:border-[#F4ECFC]/25 dark:hover:bg-white/5 ${focus}`;

function Sec({
  id,
  label,
  alt = false,
  children,
}: {
  id?: string;
  label: string;
  alt?: boolean;
  children: ReactNode;
}) {
  return (
    <section
      id={id}
      aria-labelledby={label}
      className={`${sans.className} scroll-mt-16 border-b border-t-2 border-b-[#1E0A33]/10 py-16 text-[#1E0A33] dark:border-b-[#F4ECFC]/10 dark:text-[#F4ECFC] lg:py-24 ${
        alt
          ? "border-t-[#7B2FBE]/25 bg-[#FBF7FD] dark:border-t-[#F5A623]/25 dark:bg-[#190B2A]"
          : "border-t-[#15803D]/20 bg-white dark:border-t-[#C58BF2]/20 dark:bg-[#12081F]"
      }`}
    >
      <div className={wrap}>
        <div className="mb-6 flex items-center justify-end">
          <span className={`${mono.className} inline-flex items-center gap-1.5 text-[10px] font-semibold uppercase tracking-[0.16em] text-[#7B2FBE]/70 dark:text-[#F5A623]/80`}>
            <span aria-hidden="true" className="h-1.5 w-1.5 rounded-full bg-[#15803D] dark:bg-[#F5A623]" />
            Winter 2026
          </span>
        </div>
        {children}
      </div>
    </section>
  );
}

/* ------------------------------------------------------------------ */
/* 1. Why Kode (4 Core Pillars)                                        */
/* ------------------------------------------------------------------ */

export function Why() {
  const pillars = [
    {
      title: "One native binary.",
      body: "Compiles to a single executable with no virtual machine and no runtime to install.",
      accent: "bg-[#7B2FBE]",
    },
    {
      title: "No garbage collector.",
      body: "Memory is reference counted so cleanup happens deterministically without GC pauses.",
      accent: "bg-[#F5A623]",
    },
    {
      title: "Errors with codes.",
      body: "Types are checked upfront and every error carries a stable code for kode explain.",
      accent: "bg-[#5B4BD6]",
    },
    {
      title: "Fits on one page.",
      body: "Functions, classes, optionals, tasks, channels, and HTTP in a small language.",
      accent: "bg-[#1E0A33] dark:bg-[#C58BF2]",
    },
  ];

  return (
    <Sec id="why" label="why-t">
      <div className="max-w-3xl">
        <h2 id="why-t" className={h2}>
          Simple to write.{" "}
          <span className="text-[#5B4378] dark:text-[#BBA6D4]">Fast to run.</span>
        </h2>
        <p className={lead}>
          If you know Go, Python, TypeScript, Dart, Java, or Kotlin, the shapes will feel familiar. Created by Ecocee.
        </p>
      </div>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {pillars.map((p) => (
          <SpotlightCell key={p.title} className="p-7">
            <span className={`block h-1 w-7 ${p.accent}`} />
            <h3 className="mt-5 text-lg font-semibold tracking-tight">{p.title}</h3>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{p.body}</p>
          </SpotlightCell>
        ))}
      </div>

      {/* What's New in v0.3.18 */}
      <div className="mt-8 border border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E0A33]/10 px-6 py-4 dark:border-[#F4ECFC]/10">
          <h3 className="text-sm font-semibold tracking-tight">
            What&apos;s new in v{VERSION}
          </h3>
          <a
            href={`${GH}/releases/tag/v${VERSION}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGithubClick("kode")}
            className={`${mono.className} text-xs ${link}`}
          >
            CHANGELOG &amp; Release Notes ↗
          </a>
        </div>
        <div className="grid divide-y divide-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <h4 className="text-sm font-semibold">Sub-ms Incremental Checking &amp; Caching (ADR 0073)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              Selective semantic checking, per-function LLVM object caching, and test result caching (<code className="font-mono text-xs">--no-cache</code> / <code className="font-mono text-xs">KODE_INCREMENTAL_CACHE=off</code>). Stat-verified <code className="font-mono text-xs">KODEICF 2</code> clean-check fast-path: <strong className="font-medium text-[#1E0A33] dark:text-white">4.04 s cold → 0.08–0.10 ms warm</strong> on 4,000,011 lines.
            </p>
          </div>
          <div className="p-6">
            <h4 className="text-sm font-semibold">Seeded Property Testing &amp; Shrinking (<code className="font-mono text-xs">std/prop</code>, ADR 0075)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">Tape</code>, <code className="font-mono text-xs">check(trials, prop)</code>, <code className="font-mono text-xs">decode_token</code>, automatic choice-tape shrinking, and <code className="font-mono text-xs">kt1_...</code> replay tokens (<code className="font-mono text-xs">kode test --seed &lt;N&gt;</code>, <code className="font-mono text-xs">--replay &lt;token&gt;</code>).
            </p>
          </div>
          <div className="border-t border-[#1E0A33]/10 p-6 dark:border-[#F4ECFC]/10">
            <h4 className="text-sm font-semibold">Developer Workflow &amp; Diagnostics (ADR 0075)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">kode cache status|prune</code>, <code className="font-mono text-xs">kode show &lt;name&gt; --callers</code>, <code className="font-mono text-xs">kode lint --dead</code>, <code className="font-mono text-xs">--self-profile</code>, <code className="font-mono text-xs">kode test --failed|--last|--slowest|--deterministic-tasks</code>, call-graph <code className="font-mono text-xs">--list</code>, and <code className="font-mono text-xs">debug_assert</code>.
            </p>
          </div>
          <div className="border-t border-[#1E0A33]/10 p-6 dark:border-[#F4ECFC]/10">
            <h4 className="text-sm font-semibold">Optional Scalars in Closures &amp; Maps (ADR 0072 / 0074)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">int?</code>, <code className="font-mono text-xs">float?</code>, and <code className="font-mono text-xs">bool?</code> now work natively in closure captures and map values (<code className="font-mono text-xs">{"{string: int?}"}</code>, <code className="font-mono text-xs">{"{string: float?}"}</code>, <code className="font-mono text-xs">{"{string: bool?}"}</code>).
            </p>
          </div>
        </div>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Beginner Tour (CodeTabs + link to /kode/guide)                   */
/* ------------------------------------------------------------------ */

export function Code() {
  return (
    <Sec id="code" label="code-t" alt>
      <div className="grid gap-10 lg:grid-cols-[0.75fr_1.5fr] lg:gap-16">
        <div>
          <h2 id="code-t" className={h2}>
            See how Kode looks.{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">Run working examples.</span>
          </h2>
          <p className={lead}>
            Start with hello world, types, functions, classes, optionals, collections, errors, and tasks.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <MagneticWrap>
              <Link href="/kode/guide" className={btnDark}>
                <span>Read full guide</span>
              </Link>
            </MagneticWrap>
            <MagneticWrap>
              <Link href="/kode/examples" className={btnLine}>
                <span>All 15 examples</span>
              </Link>
            </MagneticWrap>
            <MagneticWrap>
              <a
                href={`${GH}/blob/main/docs/reference/cheatsheet.md`}
                target="_blank"
                rel="noopener noreferrer"
                className={btnLine}
              >
                <span>Cheat sheet</span>
              </a>
            </MagneticWrap>
          </div>
        </div>

        <CodeTabs />
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 3. Speed & Full Language Comparison (from benchmarks/report.md)     */
/* ------------------------------------------------------------------ */

type BenchSortKey = "default" | "kodeMs" | "cMs" | "goMs" | "rssMb";

const INITIAL_BENCHMARKS = [
  { name: "fib(38)", kode: "66 ms", kodeMs: 66, c: "57 ms", cMs: 57, go: "98 ms", goMs: 98, node: "266 ms", py: "2,653 ms", rss: "1.84 MB", rssMb: 1.84 },
  { name: "loop_mod", kode: "12 ms", kodeMs: 12, c: "11 ms", cMs: 11, go: "29 ms", goMs: 29, node: "50 ms", py: "2,750 ms", rss: "1.69 MB", rssMb: 1.69 },
  { name: "mandel", kode: "12 ms", kodeMs: 12, c: "11 ms", cMs: 11, go: "13 ms", goMs: 13, node: "31 ms", py: "689 ms", rss: "1.69 MB", rssMb: 1.69 },
  { name: "collatz", kode: "222 ms", kodeMs: 222, c: "149 ms", cMs: 149, go: "227 ms", goMs: 227, node: "1,769 ms", py: "13,420 ms", rss: "1.69 MB", rssMb: 1.69 },
  { name: "sieve", kode: "19 ms", kodeMs: 19, c: "11 ms", cMs: 11, go: "21 ms", goMs: 21, node: "150 ms", py: "1,629 ms", rss: "11.4 MB", rssMb: 11.4 },
];

export function Speed() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [sortKey, setSortKey] = useState<BenchSortKey>("default");
  const [sortAsc, setSortAsc] = useState(true);
  const [removedStack, setRemovedStack] = useState<string[]>([]);

  const handleSort = (key: Exclude<BenchSortKey, "default">) => {
    if (sortKey === key) {
      setSortAsc((prev) => !prev);
    } else {
      setSortKey(key);
      setSortAsc(true);
    }
  };

  const visibleRows = INITIAL_BENCHMARKS.filter((b) => !removedStack.includes(b.name));
  const sortedRows =
    sortKey === "default"
      ? visibleRows
      : [...visibleRows].sort((a, b) =>
          sortAsc ? a[sortKey] - b[sortKey] : b[sortKey] - a[sortKey]
        );

  const lastRemoved = removedStack[removedStack.length - 1];

  const handleUndo = () => {
    setRemovedStack((prev) => prev.slice(0, -1));
  };

  const highlights = [
    { val: 1.05, decimals: 2, suffix: "×", label: "vs C (-O2) on loop_mod (11.7 ms vs 11.1 ms)" },
    { val: 0.08, decimals: 2, suffix: " ms", label: "Warm KODEICF 2 clean-check on 4M lines (4.04 s cold)" },
    { val: 1.69, decimals: 2, suffix: " MB", label: "Peak RSS on loop_mod (vs Python 14.2 MB, Node 47.4 MB)" },
    { val: 286, decimals: 0, suffix: " KB", label: "Windows hello --release binary (ld.lld, ADR 0068)" },
  ];

  return (
    <Sec id="footprint" label="speed-t">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 id="speed-t" className={h2}>
            Compare Kode with C, Go, Node, and Python.
          </h2>
        </div>
        <a
          href={`${GH}/blob/main/benchmarks/report.md`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackGithubClick("kode")}
          className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}
        >
          benchmarks/report.md
        </a>
      </div>

      <p className={lead}>
        Measured on Apple silicon (10 cores) using hyperfine 2.0.0. Kode runs near C speed and uses a fraction of the memory of Node or Python.
      </p>

      <div className="mt-8 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.label} className="p-5">
            <div className={`${mono.className} text-2xl font-semibold tracking-tight text-[#7B2FBE] dark:text-[#F5A623]`}>
              <NumberCounter value={h.val} decimals={h.decimals} suffix={h.suffix} />
            </div>
            <p className={`mt-1 text-xs ${muted}`}>{h.label}</p>
          </div>
        ))}
      </div>

      <div className="mt-6 rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] p-5 text-[#F4ECFC] dark:border-[#F4ECFC]/15 sm:p-7">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead>
              <tr className="border-b border-white/10 text-[11px] uppercase tracking-wider text-[#BBA6D4]">
                <th className="pb-3 font-semibold">Program</th>
                <th className="pb-3 font-semibold text-[#F5A623]">
                  <button
                    type="button"
                    onClick={() => handleSort("kodeMs")}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <span>Kode</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="pb-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort("cMs")}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <span>C (-O2)</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="pb-3 font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort("goMs")}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <span>Go</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="pb-3 font-semibold">Node v24</th>
                <th className="pb-3 font-semibold">Python 3.14</th>
                <th className="pb-3 text-right font-semibold">
                  <button
                    type="button"
                    onClick={() => handleSort("rssMb")}
                    className="inline-flex items-center gap-1 hover:text-white"
                  >
                    <span>Kode RSS</span>
                    <ArrowUpDown className="h-3 w-3" />
                  </button>
                </th>
                <th className="w-8 pb-3 text-right font-semibold">
                  <span className="sr-only">Hide row</span>
                </th>
              </tr>
            </thead>
            <tbody className={`${mono.className} divide-y divide-white/5`}>
              {mounted ? (
                <AnimatePresence initial={false}>
                  {sortedRows.map((b) => (
                    <motion.tr
                      key={b.name}
                      layout={!prefersReduced}
                      initial={prefersReduced ? false : { opacity: 0, y: -8 }}
                      animate={{ opacity: 1, y: 0 }}
                      exit={prefersReduced ? undefined : { opacity: 0, x: 18 }}
                      transition={SPRING_SNAPPY}
                      className="hover:bg-white/[0.02]"
                    >
                      <td className="py-3 font-medium text-white">{b.name}</td>
                      <td className="py-3 font-bold text-[#F5A623]">{b.kode}</td>
                      <td className="py-3 text-[#C58BF2]">{b.c}</td>
                      <td className="py-3 text-white/80">{b.go}</td>
                      <td className="py-3 text-white/60">{b.node}</td>
                      <td className="py-3 text-white/40">{b.py}</td>
                      <td className="py-3 text-right text-xs text-[#7FE0C4]">{b.rss}</td>
                      <td className="py-3 text-right">
                        <motion.button
                          type="button"
                          onClick={() => setRemovedStack((prev) => [...prev, b.name])}
                          whileTap={prefersReduced ? undefined : { scale: 0.9 }}
                          aria-label={`Hide ${b.name} row`}
                          className="inline-flex h-6 w-6 items-center justify-center rounded-[3px] text-[#BBA6D4]/60 transition-colors hover:bg-white/10 hover:text-white"
                        >
                          <X className="h-3.5 w-3.5" />
                        </motion.button>
                      </td>
                    </motion.tr>
                  ))}
                </AnimatePresence>
              ) : (
                sortedRows.map((b) => (
                  <tr key={b.name} className="hover:bg-white/[0.02]">
                    <td className="py-3 font-medium text-white">{b.name}</td>
                    <td className="py-3 font-bold text-[#F5A623]">{b.kode}</td>
                    <td className="py-3 text-[#C58BF2]">{b.c}</td>
                    <td className="py-3 text-white/80">{b.go}</td>
                    <td className="py-3 text-white/60">{b.node}</td>
                    <td className="py-3 text-white/40">{b.py}</td>
                    <td className="py-3 text-right text-xs text-[#7FE0C4]">{b.rss}</td>
                    <td className="py-3 text-right" />
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
        {mounted && (
          <AnimatePresence initial={false}>
            {lastRemoved && (
              <motion.div
                initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                animate={{ opacity: 1, height: "auto" }}
                exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                transition={SPRING_SNAPPY}
                className="overflow-hidden"
              >
                <div className="mt-3 flex items-center justify-between border-t border-white/10 pt-3 text-xs text-[#D9C8EE]">
                  <span>
                    Hidden <code className="font-mono text-[#F5A623]">{lastRemoved}</code>
                  </span>
                  <motion.button
                    type="button"
                    onClick={handleUndo}
                    whileTap={prefersReduced ? undefined : { scale: 0.96 }}
                    transition={SPRING_PRESS}
                    className="inline-flex items-center gap-1.5 rounded-[3px] border border-white/20 px-2.5 py-1 font-medium text-white hover:border-[#F5A623]"
                  >
                    <RotateCcw className="h-3 w-3" />
                    <span>Undo</span>
                  </motion.button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        )}
        <p className="mt-4 border-t border-white/10 pt-4 text-xs text-[#BBA6D4]">
          Note: <code className="font-mono text-[#F5A623]">fib(38)</code> was measured with its input read at runtime (argv, so it cannot be constant-folded) on an Apple M5 (10 cores, macOS 27.2 / arm64) with hyperfine 2.0.0: <code className="font-mono text-[#F5A623]">hyperfine --warmup 1 --runs 5 &apos;/tmp/fib_kode 38&apos; &apos;/tmp/fib_c 38&apos; &apos;/tmp/fib_go 38&apos; &apos;node benchmarks/fib/main.js 38&apos; &apos;python3 benchmarks/fib/main.py 38&apos;</code>. Kode&apos;s optimizer still inlines one recursive step before LLVM; <code className="font-mono text-[#F5A623]">sieve</code> is a known outlier. Full numbers and unoptimized runs are in <code className="font-mono text-[#F5A623]">benchmarks/report.md</code>.
        </p>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 4. Docs, Features & Beta Status                                     */
/* ------------------------------------------------------------------ */

export function Inside() {
  const docCards = [
    {
      title: "Language Guide",
      desc: "Beginner tutorial covering types, functions, classes, optionals, errors, and tasks.",
      href: "/kode/guide",
      internal: true,
    },
    {
      title: "Cheat Sheet",
      desc: "One-page syntax reference for quick lookup while coding.",
      href: `${DOC}/reference/cheatsheet.md`,
      internal: false,
    },
    {
      title: "Language Spec",
      desc: "13 normative chapters covering Kode syntax and semantics.",
      href: `${GH}/tree/main/docs/reference/spec`,
      internal: false,
    },
    {
      title: "Examples",
      desc: "15 verified programs: CLI tools, HTTP Router API, channels, PostgreSQL, and the standard library.",
      href: "/kode/examples",
      internal: true,
    },
    {
      title: "Error Index",
      desc: "All 106 compiler error codes explained, also via kode explain.",
      href: `${DOC}/reference/errors/index.md`,
      internal: false,
    },
    {
      title: "ADRs & Status",
      desc: "75 architecture decisions, 84 run-pass / 138 compile-fail tests, and platform status.",
      href: `${DOC}/STATUS.md`,
      internal: false,
    },
    {
      title: "Agent Setup",
      desc: "Verified install, kode doctor, write/check/run/test/build path, and links for coding agents.",
      href: `${DOC}/agents/setup.md`,
      internal: false,
    },
  ];

  return (
    <Sec id="inside" label="in-t" alt>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <h2 id="in-t" className={h2}>
          Everything you need to learn Kode (v{VERSION}).
        </h2>
        <a
          href={`${DOC}/README.md`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackGithubClick("kode")}
          className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}
        >
          Documentation map
        </a>
      </div>

      <p className={lead}>
        Start with the interactive guide on this site, or jump straight to the specification, examples, and error index on GitHub.
      </p>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
        {docCards.map((d) =>
          d.internal ? (
            <SpotlightCell key={d.title}>
              <Link
                href={d.href}
                className={`group flex h-full flex-col justify-between p-7 transition-colors ${focus}`}
              >
                <div>
                  <h3 className="text-base font-semibold tracking-tight">
                    {d.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{d.desc}</p>
                </div>
              </Link>
            </SpotlightCell>
          ) : (
            <SpotlightCell key={d.title}>
              <a
                href={d.href}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className={`group flex h-full flex-col justify-between p-7 transition-colors ${focus}`}
              >
                <div>
                  <h3 className="text-base font-semibold tracking-tight">
                    {d.title}
                  </h3>
                  <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{d.desc}</p>
                </div>
              </a>
            </SpotlightCell>
          )
        )}
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 5. Works With AI Tools                                              */
/* ------------------------------------------------------------------ */

export function Agents() {
  const lines = [
    "npx skills add ecocee/kode-language-skill",
    "kode check service.kode --format=json --self-profile",
    "kode show handle_req --callers && kode lint --dead",
    "kode test --seed 42 --deterministic-tasks",
    "kode cache status && kode cache prune --dry-run",
  ];
  return (
    <Sec id="agents" label="ag-t">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <h2 id="ag-t" className={h2}>
            Clear errors and fast incremental tooling.
          </h2>
          <p className={lead}>
            Install the official Kode Agent Skill for Claude Code, Codex, Cursor, Gemini CLI, and OpenCode, or use <code className="font-mono text-sm">kode check --format=json</code>, <code className="font-mono text-sm">kode show --callers</code>, <code className="font-mono text-sm">kode lint --dead</code>, <code className="font-mono text-sm">--self-profile</code>, <code className="font-mono text-sm">kode cache status|prune</code>, and seeded <code className="font-mono text-sm">std/prop</code> tests.
          </p>
          <div className="mt-5 max-w-md">
            <Copy text="npx skills add ecocee/kode-language-skill" />
          </div>
          <div className="mt-6 flex flex-wrap gap-3">
            <a
              href="https://github.com/ecocee/kode-language-skill"
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className={btnDark}
            >
              <span>Kode Agent Skill</span>
            </a>
            <a
              href="https://kode.ecocee.in/setup.md"
              target="_blank"
              rel="noopener noreferrer"
              className={btnLine}
            >
              <span>setup.md</span>
            </a>
            <a
              href="https://kode.ecocee.in/llms.txt"
              target="_blank"
              rel="noopener noreferrer"
              className={btnLine}
            >
              <span>llms.txt</span>
            </a>
            <Link href="/kode/guide/cli-and-compiler" className={btnLine}>
              <span>CLI reference</span>
            </Link>
          </div>
        </div>

        <div
          className={`${mono.className} rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] p-6 text-[13.5px] leading-8 text-[#F4ECFC] dark:border-[#F4ECFC]/15 sm:p-8`}
          role="img"
          aria-label="Agent skill install and compiler commands: check with JSON output, lsp, test, fmt, doctor, and leak check"
        >
          {lines.map((l) => (
            <div key={l} className="overflow-x-auto whitespace-nowrap">
              <span className="text-[#F5A623]">$ </span>
              {l}
            </div>
          ))}
        </div>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Install, Setup & Release v0.3.18 Downloads                       */
/* ------------------------------------------------------------------ */

type Platform = "mac" | "linux" | "windows";

const PLATFORMS: Record<
  Platform,
  {
    label: string;
    note: string;
    installCmd: string;
    prereqTitle: string;
    prereqCmd: string;
    prereqDesc: string;
    uninstallCmd: string;
    uninstallNote: string;
  }
> = {
  mac: {
    label: "macOS",
    note: "Tested on Apple Silicon (arm64). Intel Macs build from source. Compiler-only installer: install.sh.",
    installCmd: "curl -fsSL https://kode.ecocee.in/setup.sh | sh",
    prereqTitle: "Check your setup",
    prereqCmd: "kode doctor",
    prereqDesc: "If clang/cc is missing, run xcode-select --install, then verify with kode doctor.",
    uninstallCmd: "curl -fsSL https://kode.ecocee.in/install.sh | sh -s -- --uninstall",
    uninstallNote: "Removes ~/.local/share/kode, ~/.local/bin/kode, and the installer PATH entry.",
  },
  linux: {
    label: "Linux",
    note: "Linux x86-64 and aarch64 supported (.tar.gz, .deb, and musl static targets). Update anytime with kode self-update --apply.",
    installCmd: "curl -fsSL https://kode.ecocee.in/setup.sh | sh",
    prereqTitle: "Update or verify setup",
    prereqCmd: "kode self-update --apply && kode doctor",
    prereqDesc: "Requires clang 15+ or gcc on PATH. Use kode self-update --apply for in-place upgrades and kode doctor to verify.",
    uninstallCmd: "curl -fsSL https://kode.ecocee.in/install.sh | sh -s -- --uninstall",
    uninstallNote: "Removes the compiler and PATH entry (or run sudo apt remove kode if installed via .deb).",
  },
  windows: {
    label: "Windows",
    note: "Supported on Windows x86-64 (Kode-Setup.exe & .tar.gz). Installs compiler + LLVM + MinGW-w64; wasm32-wasi is preview.",
    installCmd: "irm https://kode.ecocee.in/setup.ps1 | iex",
    prereqTitle: "Or use Kode-Setup.exe / self-update",
    prereqCmd: "kode self-update --apply && kode doctor",
    prereqDesc: "Kode-Setup.exe installs Kode, LLVM clang & MinGW-w64 gcc via winget, sets KODE_CLANG/KODE_CC, and runs kode doctor.",
    uninstallCmd: "& ([scriptblock]::Create((irm https://kode.ecocee.in/install.ps1))) -Uninstall",
    uninstallNote: "Removes the Kode binary and user PATH entry (or uninstall Kode via Windows Settings if installed with Kode-Setup.exe).",
  },
};

const RELEASE_ASSETS = [
  {
    platform: "macOS (Apple Silicon arm64)",
    file: `kode-v${VERSION}-macos-arm64.tar.gz`,
    href: `${GH}/releases/download/v${VERSION}/kode-v${VERSION}-macos-arm64.tar.gz`,
  },
  {
    platform: "Linux (x86-64 tarball)",
    file: `kode-v${VERSION}-linux-x86_64.tar.gz`,
    href: `${GH}/releases/download/v${VERSION}/kode-v${VERSION}-linux-x86_64.tar.gz`,
  },
  {
    platform: "Linux (Debian / Ubuntu .deb)",
    file: `kode-v${VERSION}-linux-x86_64.deb`,
    href: `${GH}/releases/download/v${VERSION}/kode-v${VERSION}-linux-x86_64.deb`,
  },
  {
    platform: "Windows (x86-64 archive)",
    file: `kode-v${VERSION}-windows-x86_64.tar.gz`,
    href: `${GH}/releases/download/v${VERSION}/kode-v${VERSION}-windows-x86_64.tar.gz`,
  },
  {
    platform: "Windows (Guided Installer)",
    file: "Kode-Setup.exe",
    href: `${GH}/releases/latest/download/Kode-Setup.exe`,
  },
];

const OS_ORDER: Platform[] = ["mac", "linux", "windows"];

const OS_SLIDE_VARIANTS = {
  enter: (dir: number) => ({ opacity: 0, x: dir * 24 }),
  center: { opacity: 1, x: 0 },
  exit: (dir: number) => ({ opacity: 0, x: dir * -24 }),
};

export function Start() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [os, setOs] = useState<Platform>("mac");
  const [direction, setDirection] = useState(1);
  const current = PLATFORMS[os];

  const selectOs = (next: Platform) => {
    const prevIdx = OS_ORDER.indexOf(os);
    const nextIdx = OS_ORDER.indexOf(next);
    setDirection(nextIdx >= prevIdx ? 1 : -1);
    setOs(next);
  };

  return (
    <Sec id="start" label="st-t" alt>
      <div className="max-w-3xl">
        <h2 id="st-t" className={h2}>
          How to install, set up, and run Kode (v{VERSION}).
        </h2>
        <p className={lead}>
          Choose your operating system below. Every release download is verified against{" "}
          <a
            href={`${GH}/releases/download/v${VERSION}/SHA256SUMS.txt`}
            target="_blank"
            rel="noopener noreferrer"
            className={link}
          >
            SHA256SUMS.txt
          </a>{" "}
          (compiler-only scripts: <code className="font-mono text-sm">install.sh</code> /{" "}
          <code className="font-mono text-sm">install.ps1</code>).
        </p>
      </div>

      {/* OS Tabs with sliding indicator */}
      <div role="tablist" aria-label="Operating system install instructions" className="mt-8 flex flex-wrap gap-2">
        {OS_ORDER.map((key) => {
          const active = os === key;
          return (
            <motion.button
              key={key}
              type="button"
              role="tab"
              aria-selected={active}
              onClick={() => selectOs(key)}
              whileTap={prefersReduced ? undefined : { scale: 0.97 }}
              transition={SPRING_PRESS}
              className={`relative rounded-[3px] px-5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "text-white"
                  : "border border-[#1E0A33]/15 bg-white text-[#5B4378] hover:border-[#7B2FBE] hover:text-[#1E0A33] dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E] dark:text-[#BBA6D4] dark:hover:text-white"
              } ${focus}`}
            >
              {active && (
                <motion.span
                  layoutId="os-tab-indicator"
                  transition={SPRING_SNAPPY}
                  className="absolute inset-0 rounded-[3px] bg-[#7B2FBE]"
                />
              )}
              <span className="relative z-10">{PLATFORMS[key].label}</span>
            </motion.button>
          );
        })}
      </div>

      {/* Setup Steps Grid with directional slide */}
      <div className="mt-6 overflow-hidden border border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
        {mounted ? (
          <AnimatePresence initial={false} custom={direction}>
            <motion.div
              key={os}
              custom={direction}
              variants={prefersReduced ? undefined : OS_SLIDE_VARIANTS}
              initial="enter"
              animate="center"
              exit="exit"
              transition={SPRING_SNAPPY}
              role="tabpanel"
              className="grid divide-y divide-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0"
            >
        <div className="space-y-6 p-7 sm:p-8">
          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
              1. Install Kode
            </span>
            <p className={`mt-1.5 text-sm ${muted}`}>{current.note}</p>
            <div className="mt-3">
              <Copy text={current.installCmd} />
            </div>
          </div>

          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
              2. {current.prereqTitle}
            </span>
            <p className={`mt-1.5 text-sm ${muted}`}>{current.prereqDesc}</p>
            <div className="mt-3">
              <Copy text={current.prereqCmd} />
            </div>
          </div>

          <div className="border-t border-[#1E0A33]/10 pt-5 dark:border-[#F4ECFC]/10">
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
              Uninstall Kode
            </span>
            <p className={`mt-1.5 text-sm ${muted}`}>{current.uninstallNote}</p>
            <div className="mt-3">
              <Copy text={current.uninstallCmd} />
            </div>
          </div>
        </div>

        {/* First Program */}
        <div className="flex flex-col justify-between bg-[#140A20] p-7 text-[#F4ECFC] sm:p-8">
          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#F5A623]`}>
              3. Write and run your first program
            </span>
            <p className="mt-2 text-sm text-[#BBA6D4]">
              Save <code className="font-mono text-white">print(&quot;hello, world&quot;)</code> to <code className="font-mono text-white">hello.kode</code>, run it, or build a standalone binary:
            </p>
            <div className="mt-4 space-y-2.5">
              <Copy text='printf "print(\"hello, world\")\n" > hello.kode' />
              <Copy text="kode run hello.kode" />
              <Copy text="kode build hello.kode --release -o hello && ./hello" />
            </div>
          </div>

          <div className="mt-6 flex flex-wrap items-center gap-3 border-t border-white/10 pt-5">
            <a
              href={`${GH}/releases/latest/download/Kode-Setup.exe`}
              onClick={() => trackGithubClick("kode")}
              className="inline-flex items-center gap-2 rounded-[3px] bg-[#F5A623] px-5 py-2.5 text-sm font-semibold text-[#140A20] transition-colors hover:bg-[#FFC857]"
            >
              <span>Download Kode-Setup.exe</span>
              <span aria-hidden="true">↓</span>
            </a>
            <Link
              href="/kode/guide"
              className="inline-flex items-center gap-2 rounded-[3px] border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <span>Full install and guide</span>
            </Link>
          </div>
        </div>
            </motion.div>
          </AnimatePresence>
        ) : (
          <div
            role="tabpanel"
            className="grid divide-y divide-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 lg:grid-cols-2 lg:divide-x lg:divide-y-0"
          >
            <div className="space-y-6 p-7 sm:p-8">
              <div>
                <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
                  1. Install Kode
                </span>
                <p className={`mt-1.5 text-sm ${muted}`}>{current.note}</p>
                <div className="mt-3">
                  <Copy text={current.installCmd} />
                </div>
              </div>
              <div>
                <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
                  2. {current.prereqTitle}
                </span>
                <p className={`mt-1.5 text-sm ${muted}`}>{current.prereqDesc}</p>
                <div className="mt-3">
                  <Copy text={current.prereqCmd} />
                </div>
              </div>
              <div className="border-t border-[#1E0A33]/10 pt-5 dark:border-[#F4ECFC]/10">
                <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
                  Uninstall Kode
                </span>
                <p className={`mt-1.5 text-sm ${muted}`}>{current.uninstallNote}</p>
                <div className="mt-3">
                  <Copy text={current.uninstallCmd} />
                </div>
              </div>
            </div>
            <div className="flex flex-col justify-between bg-[#140A20] p-7 text-[#F4ECFC] sm:p-8">
              <div>
                <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#F5A623]`}>
                  3. Write and run your first program
                </span>
                <p className="mt-2 text-sm text-[#BBA6D4]">
                  Save <code className="font-mono text-white">print(&quot;hello, world&quot;)</code> to <code className="font-mono text-white">hello.kode</code>, run it, or build a standalone binary:
                </p>
              </div>
            </div>
          </div>
        )}
      </div>

      {/* Use a coding agent */}
      <div className="mt-8 flex flex-col justify-between gap-4 border border-[#1E0A33]/10 bg-white p-6 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h3 className="text-lg font-semibold tracking-tight">Use a coding agent or Agent Skill</h3>
          <p className={`mt-1 text-sm ${muted}`}>
            Add the official skill to Claude Code, Codex, Cursor, Gemini CLI, or OpenCode, or point your agent to{" "}
            <a href="https://kode.ecocee.in/setup.md" target="_blank" rel="noopener noreferrer" className={link}>
              setup.md
            </a>{" "}
            and{" "}
            <a href="https://kode.ecocee.in/llms.txt" target="_blank" rel="noopener noreferrer" className={link}>
              llms.txt
            </a>.
          </p>
        </div>
        <div className="flex min-w-[300px] flex-col gap-2">
          <Copy text="npx skills add ecocee/kode-language-skill" />
          <Copy text="Read https://kode.ecocee.in/setup.md and set up Kode." />
        </div>
      </div>

      {/* Official VS Code Extension */}
      <div className="mt-8 flex flex-col justify-between gap-6 border border-[#1E0A33]/10 bg-white p-6 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <h3 className="text-lg font-semibold tracking-tight">
            Official Kode VS Code Extension (<code className="font-mono text-sm">ECOCEE.kode</code>)
          </h3>
          <p className={`mt-1 text-sm ${muted}`}>
            Get syntax highlighting, snippets, and language support for <code className="font-mono text-xs">.kode</code> files directly in VS Code.
          </p>
        </div>

        <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
          <div className="min-w-[260px]">
            <Copy text="code --install-extension ECOCEE.kode" />
          </div>
          <MagneticWrap>
            <a
              href="https://marketplace.visualstudio.com/items?itemName=ECOCEE.kode"
              target="_blank"
              rel="noopener noreferrer"
              className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] bg-[#7B2FBE] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6522A3] ${focus}`}
            >
              <span>VS Code Marketplace</span>
            </a>
          </MagneticWrap>
        </div>
      </div>

      {/* Published Assets Table */}
      <div className="mt-8 border border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E0A33]/10 px-6 py-4 dark:border-[#F4ECFC]/10">
          <div>
            <h3 className="text-sm font-semibold tracking-tight">
              Release v{VERSION} Downloads
            </h3>
            <p className={`mt-0.5 text-xs ${muted}`}>
              Kode-Setup.exe also installs clang and gcc via winget and runs kode doctor.
            </p>
          </div>
          <a
            href={`${GH}/releases/download/v${VERSION}/SHA256SUMS.txt`}
            target="_blank"
            rel="noopener noreferrer"
            className={`${mono.className} text-xs ${link}`}
          >
            SHA256SUMS.txt
          </a>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <tbody className="divide-y divide-[#1E0A33]/10 dark:divide-[#F4ECFC]/10">
              {RELEASE_ASSETS.map((asset) => (
                <tr key={asset.file} className="hover:bg-[#F9F6FC] dark:hover:bg-white/[0.02]">
                  <td className="px-6 py-3.5 font-medium">{asset.platform}</td>
                  <td className={`${mono.className} px-6 py-3.5 text-xs ${muted}`}>{asset.file}</td>
                  <td className="px-6 py-3.5 text-right">
                    <a
                      href={asset.href}
                      onClick={() => trackGithubClick("kode")}
                      className={`${mono.className} text-xs font-semibold text-[#7B2FBE] hover:underline dark:text-[#F5A623]`}
                    >
                      Download ↓
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 7. Beta Status & Roadmap                                            */
/* ------------------------------------------------------------------ */

export function Roadmap() {
  const journey = [
    {
      tag: "Done",
      version: "v0.0.1 — v0.2.0",
      body: "Core syntax, type checker, mid-level IR, reference counting, tasks, and channels.",
      current: false,
    },
    {
      tag: "Beta (Current)",
      version: `v${VERSION}`,
      body: "Sub-ms incremental checking & KODEICF 2 caching (4.04 s cold -> 0.08–0.10 ms warm on 4M lines, ADR 0073), std/prop seeded property testing with automatic shrinking & kt1_... replay tokens (ADR 0075), kode cache status|prune, kode show --callers, kode lint --dead, --self-profile, --deterministic-tasks, debug_assert, and optional scalars in closure captures (ADR 0072) & map values (ADR 0074).",
      current: true,
    },
    {
      tag: "Next",
      version: "v0.4.0-alpha",
      body: "Bundled LLVM 21.1 toolchain and expanded standard library.",
      current: false,
    },
    {
      tag: "Goal",
      version: "Long-term",
      body: "Self-hosting compiler written in Kode, verified Windows binaries, and a stable spec.",
      current: false,
    },
  ];

  return (
    <Sec id="roadmap" label="rm-t">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <h2 id="rm-t" className={h2}>
            Where Kode is today.
          </h2>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <a
            href={`${DOC}/planning/PRODUCTION_READINESS.md`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGithubClick("kode")}
            className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}
          >
            Production readiness
          </a>
          <Link href="/kode/guide/generics-and-advanced#beta-limits" className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}>
            Read all limits
          </Link>
        </div>
      </div>

      <p className={lead}>
        Kode is beta software developed in the open by Ecocee. Language and tooling work today on macOS, Linux, and Windows; <code className="font-mono text-sm">wasm32-wasi</code> is preview and the self-hosted front end is partial.
      </p>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {journey.map((item) => (
          <div
            key={item.version}
            className={`flex flex-col justify-between p-6 ${
              item.current
                ? "bg-[#140A20] text-white"
                : "bg-white text-[#1E0A33] dark:bg-[#1B0B2E]/60 dark:text-[#F4ECFC]"
            }`}
          >
            <div>
              <span
                className={`${mono.className} inline-block rounded-[3px] px-2 py-0.5 text-[11px] font-semibold ${
                  item.current
                    ? "bg-[#F5A623] text-[#140A20]"
                    : "border border-[#1E0A33]/15 text-[#5B4378] dark:border-white/15 dark:text-[#BBA6D4]"
                }`}
              >
                {item.tag}
              </span>
              <h3 className="mt-4 text-lg font-semibold tracking-tight">{item.version}</h3>
              <p className={`mt-2 text-sm leading-relaxed ${item.current ? "text-[#F4ECFC]/80" : muted}`}>
                {item.body}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* What's New in v0.3.18 */}
      <div className="mt-8 border border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E0A33]/10 px-6 py-4 dark:border-[#F4ECFC]/10">
          <h3 className="text-sm font-semibold tracking-tight">
            What&apos;s new in v{VERSION}
          </h3>
          <a
            href={`${GH}/releases/tag/v${VERSION}`}
            target="_blank"
            rel="noopener noreferrer"
            onClick={() => trackGithubClick("kode")}
            className={`${mono.className} text-xs ${link}`}
          >
            CHANGELOG &amp; Release Notes ↗
          </a>
        </div>
        <div className="grid divide-y divide-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0">
          <div className="p-6">
            <h4 className="text-sm font-semibold">Sub-ms Incremental Checking &amp; Caching (ADR 0073)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              Selective semantic checking, per-function LLVM object caching, and test result caching (<code className="font-mono text-xs">--no-cache</code> / <code className="font-mono text-xs">KODE_INCREMENTAL_CACHE=off</code>). Stat-verified <code className="font-mono text-xs">KODEICF 2</code> clean-check fast-path: <strong className="font-medium text-[#1E0A33] dark:text-white">4.04 s cold → 0.08–0.10 ms warm</strong> on 4,000,011 lines.
            </p>
          </div>
          <div className="p-6">
            <h4 className="text-sm font-semibold">Seeded Property Testing &amp; Shrinking (<code className="font-mono text-xs">std/prop</code>, ADR 0075)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">Tape</code>, <code className="font-mono text-xs">check(trials, prop)</code>, <code className="font-mono text-xs">decode_token</code>, automatic choice-tape shrinking, and <code className="font-mono text-xs">kt1_...</code> replay tokens (<code className="font-mono text-xs">kode test --seed &lt;N&gt;</code>, <code className="font-mono text-xs">--replay &lt;token&gt;</code>).
            </p>
          </div>
          <div className="border-t border-[#1E0A33]/10 p-6 dark:border-[#F4ECFC]/10">
            <h4 className="text-sm font-semibold">Developer Workflow &amp; Diagnostics (ADR 0075)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">kode cache status|prune</code>, <code className="font-mono text-xs">kode show &lt;name&gt; --callers</code>, <code className="font-mono text-xs">kode lint --dead</code>, <code className="font-mono text-xs">--self-profile</code>, <code className="font-mono text-xs">kode test --failed|--last|--slowest|--deterministic-tasks</code>, call-graph <code className="font-mono text-xs">--list</code>, and <code className="font-mono text-xs">debug_assert</code>.
            </p>
          </div>
          <div className="border-t border-[#1E0A33]/10 p-6 dark:border-[#F4ECFC]/10">
            <h4 className="text-sm font-semibold">Optional Scalars in Closures &amp; Maps (ADR 0072 / 0074)</h4>
            <p className={`mt-1.5 text-sm leading-relaxed ${muted}`}>
              <code className="font-mono text-xs">int?</code>, <code className="font-mono text-xs">float?</code>, and <code className="font-mono text-xs">bool?</code> now work natively in closure captures and map values (<code className="font-mono text-xs">{"{string: int?}"}</code>, <code className="font-mono text-xs">{"{string: float?}"}</code>, <code className="font-mono text-xs">{"{string: bool?}"}</code>).
            </p>
          </div>
        </div>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 8. FAQ                                                              */
/* ------------------------------------------------------------------ */

export function KodeFAQ() {
  const prefersReduced = useReducedMotion();
  const [mounted, setMounted] = useState(false);
  useEffect(() => setMounted(true), []);
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is Kode and who develops it?",
      a: "Kode is a statically typed language developed by Ecocee (Ernakulam, Kerala, India) that compiles to one native binary with reference-counted memory and no garbage collector.",
    },
    {
      q: "How do I install Kode on macOS, Linux, or Windows?",
      a: "On macOS and Linux, run curl -fsSL https://kode.ecocee.in/setup.sh | sh. On Windows (preview), run irm https://kode.ecocee.in/setup.ps1 | iex or download Kode-Setup.exe. Coding agents can read https://kode.ecocee.in/setup.md.",
    },
    {
      q: "Is Kode production-ready or still in beta?",
      a: "Kode is in beta (v0.3.18, Runtime ABI 0006, Apache-2.0). macOS arm64, Linux (x86-64, aarch64, .deb, musl static), and Windows x86-64 are supported; wasm32-wasi is preview, and selfhost/ is in progress.",
    },
    {
      q: "What are the current limitations?",
      a: "No JIT or shared runtime, reference counting with `weak` fields to break cycles (unbroken strong cycles leak; there is no cycle collector), checked arithmetic by default, no C FFI ownership boundary, no DWARF or backtraces, self-hosted compiler emits LLVM IR for arithmetic, booleans, and function calls (SH-1) but has no full code generator or bootstrap, Windows is a preview target, and PostgreSQL ships as an official-package design (docs/database.md). See docs/planning/PRODUCTION_READINESS.md.",
    },
    {
      q: "What license is Kode under?",
      a: "Kode is free and open source under the Apache-2.0 license.",
    },
  ];

  return (
    <Sec id="faq" label="faq-heading" alt>
      <h2 id="faq-heading" className={h2}>
        Frequently asked questions.
      </h2>

      <div className="mt-8 divide-y divide-[#1E0A33]/10 border-y border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10">
        {faqs.map((f, idx) => {
          const isOpen = openIndex === idx;
          return (
            <motion.div key={f.q} layout={!prefersReduced} transition={SPRING_SNAPPY}>
              <motion.button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                whileTap={prefersReduced ? undefined : { scale: 0.99 }}
                transition={SPRING_PRESS}
                className={`flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium transition-colors hover:text-[#7B2FBE] dark:hover:text-[#F5A623] ${focus}`}
              >
                <span>{f.q}</span>
                <MorphIcon iconKey={isOpen ? "minus" : "plus"} className="shrink-0 text-[#5B4378] dark:text-[#BBA6D4]">
                  {isOpen ? <Minus className="h-4 w-4" /> : <Plus className="h-4 w-4" />}
                </MorphIcon>
              </motion.button>
              {mounted ? (
                <AnimatePresence initial={false}>
                  {isOpen && (
                    <motion.div
                      initial={prefersReduced ? false : { opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: "auto" }}
                      exit={prefersReduced ? undefined : { opacity: 0, height: 0 }}
                      transition={SPRING_SNAPPY}
                      className="overflow-hidden"
                    >
                      <p className={`pb-5 pr-8 text-[15px] leading-relaxed ${muted}`}>
                        {f.a}
                      </p>
                    </motion.div>
                  )}
                </AnimatePresence>
              ) : (
                isOpen && (
                  <p className={`pb-5 pr-8 text-[15px] leading-relaxed ${muted}`}>
                    {f.a}
                  </p>
                )
              )}
            </motion.div>
          );
        })}
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 9. Footer                                                          */
/* ------------------------------------------------------------------ */

export function Footer() {
  const columns: [string, [string, string][]][] = [
    [
      "Learn Kode",
      [
        ["Language guide", "/kode/guide"],
        ["Install guide", `${DOC}/guides/install.md`],
        ["Cheat sheet", `${DOC}/reference/cheatsheet.md`],
        ["Docs map", `${DOC}/README.md`],
        ["Examples", "/kode/examples"],
      ],
    ],
    [
      "Explore",
      [
        ["Why Kode", "/kode#why"],
        ["Benchmarks", "/kode#footprint"],
        ["Showcase", "/kode/showcase"],
        ["Install & download", "/kode#start"],
        ["VS Code extension", "https://marketplace.visualstudio.com/items?itemName=ECOCEE.kode"],
        ["Beta limits", "/kode/guide/generics-and-advanced#beta-limits"],
      ],
    ],
    [
      "Community",
      [
        ["GitHub repository", GH],
        ["Releases", `${GH}/releases`],
        ["Issues", `${GH}/issues`],
        ["Contributing", `${GH}/blob/main/CONTRIBUTING.md`],
      ],
    ],
  ];

  return (
    <>
      <HolidayReleaseSection variant="kode" />
      <footer className={`${sans.className} overflow-hidden border-t border-[#1E0A33]/10 bg-[#140A20] text-[#F4ECFC] dark:border-[#F4ECFC]/10`}>
      <ChristmasFooterBanner variant="kode" />
      <div className={`${wrap} pt-16 lg:pt-20`}>
        <div className="grid gap-14 py-10 lg:grid-cols-[1.15fr_2fr] lg:gap-20 lg:py-14">
          <div>
            <Link href="/kode" aria-label="Kode home" className={`inline-flex items-center gap-3 ${focus}`}>
              <Image
                src="/kode/logo.png"
                alt="Kode logo"
                width={48}
                height={48}
                className="h-12 w-12 rounded-[6px] object-contain"
                unoptimized
              />
              <span className="text-xl font-semibold tracking-tight text-white">Kode</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#BBA6D4]">
              A statically typed language by{" "}
              <Link href="/" className="text-[#F5A623] underline underline-offset-4 hover:text-white">
                Ecocee
              </Link>
              {" "}that compiles to one native binary. Star the repo on{" "}
              <a
                href={GH}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className="text-white underline underline-offset-4 hover:text-[#F5A623]"
              >
                GitHub
              </a>
              .
            </p>

            <div className={`${mono.className} mt-6 flex flex-wrap items-center gap-2 text-xs`}>
              <span className="rounded-[3px] border border-white/15 px-2.5 py-1 text-[#D9C8EE]">Apache-2.0</span>
              <span className="rounded-[3px] border border-white/15 px-2.5 py-1 text-[#F5A623]">v{VERSION}</span>
              <span className="rounded-[3px] border border-white/15 px-2.5 py-1 text-[#D9C8EE]">ABI 0006</span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-x-8 gap-y-10 sm:grid-cols-3 sm:gap-x-10">
            {columns.map(([heading, links]) => (
              <nav key={heading} aria-label={heading}>
                <h3 className="text-sm font-semibold tracking-wide text-white">{heading}</h3>
                <ul className="mt-5 space-y-3.5">
                  {links.map(([label, url]) => {
                    const external = url.startsWith("http");
                    return (
                      <li key={label}>
                        {external ? (
                          <a
                            href={url}
                            target="_blank"
                            rel="noopener noreferrer"
                            onClick={() => {
                              if (url.includes("github.com/ecocee/Kode")) {
                                trackGithubClick("kode");
                              }
                            }}
                            className={`group inline-flex items-center gap-1.5 text-sm text-[#BBA6D4] transition-colors hover:text-white ${focus}`}
                          >
                            <span>{label}</span>
                            <span
                              aria-hidden="true"
                              className="text-[11px] opacity-40 transition-all group-hover:translate-x-0.5 group-hover:-translate-y-0.5 group-hover:opacity-100"
                            >
                              ↗
                            </span>
                          </a>
                        ) : (
                          <Link
                            href={url}
                            className={`text-sm text-[#BBA6D4] transition-colors hover:text-white ${focus}`}
                          >
                            {label}
                          </Link>
                        )}
                      </li>
                    );
                  })}
                </ul>
              </nav>
            ))}
          </div>
        </div>

        <div className="overflow-hidden border-t border-white/10 pb-8 pt-6">
          <p
            aria-hidden="true"
            className="select-none whitespace-nowrap text-[clamp(5rem,17.5vw,15rem)] font-semibold leading-[0.82] tracking-[-0.09em] text-white/[0.055]"
          >
            KODE<span className="text-[#F5A623]/35">.</span>
          </p>
        </div>
      </div>

      <div className="border-t border-white/10">
        <div className={`${wrap} flex flex-col gap-6 py-6 sm:flex-row sm:items-center sm:justify-between`}>
          <div className="flex flex-col gap-1">
            <p className="text-sm text-[#D9C8EE]">© 2026 Ecocee. All rights reserved.</p>
            <p className="text-xs text-[#8E78A5]">
              Apache-2.0 license. &quot;Kode&quot; and &quot;Ecocee&quot; are trademarks.
            </p>
          </div>

          <Link
            href="/"
            className={`group inline-flex w-fit items-center gap-3 transition-opacity hover:opacity-85 ${focus}`}
          >
            <Image
              src="/ecocee-christmas-logo.png"
              alt="Ecocee"
              width={64}
              height={36}
              className="h-[36px] w-auto rounded-[5px] object-contain"
            />
            <span>
              <span className="block text-[11px] uppercase tracking-wider text-[#8E78A5]">
                Developed by
              </span>
              <span className="block text-sm font-semibold text-white">
                Ecocee
                <span className="ml-2 font-normal text-[#BBA6D4]">· Ernakulam, Kerala, India</span>
              </span>
            </span>
            <span aria-hidden="true" className="ml-1 text-sm text-[#BBA6D4] transition-transform group-hover:translate-x-1">
              ↗
            </span>
          </Link>
        </div>
      </div>
    </footer>
    </>
  );
}
