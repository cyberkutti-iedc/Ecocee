"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { CodeTabs, Copy } from "./client";
import { trackGithubClick } from "@/lib/analytics";

/**
 * Kode landing page sections below hero.tsx.
 * Updated for Kode v0.3.11 (beta, ABI 0006, Apache-2.0) with beginner tour,
 * benchmarks, v0.3.11 downloads, beta limitations, and links to /kode/guide.
 */

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH = "https://github.com/ecocee/Kode";
const DOC = `${GH}/blob/main/docs`;
const VERSION = "0.3.11";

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
      className={`${sans.className} scroll-mt-16 border-b border-[#1E0A33]/10 py-16 text-[#1E0A33] dark:border-[#F4ECFC]/10 dark:text-[#F4ECFC] lg:py-24 ${
        alt ? "bg-[#F9F6FC] dark:bg-[#160A24]" : "bg-white dark:bg-[#12081F]"
      }`}
    >
      <div className={wrap}>{children}</div>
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
        <span className={eyebrow}>Why Kode</span>
        <h2 id="why-t" className={`${h2} mt-3`}>
          Simple to write.{" "}
          <span className="text-[#5B4378] dark:text-[#BBA6D4]">Fast to run.</span>
        </h2>
        <p className={lead}>
          If you know Go, Python, TypeScript, Dart, Java, or Kotlin, the shapes will feel familiar. Created by Ecocee.
        </p>
      </div>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {pillars.map((p) => (
          <div key={p.title} className="p-7">
            <span className={`block h-1 w-7 ${p.accent}`} />
            <h3 className="mt-5 text-lg font-semibold tracking-tight">{p.title}</h3>
            <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{p.body}</p>
          </div>
        ))}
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
          <span className={eyebrow}>Beginner tour</span>
          <h2 id="code-t" className={`${h2} mt-3`}>
            See how Kode looks.{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">Try real examples.</span>
          </h2>
          <p className={lead}>
            Start with hello world, types, functions, classes, optionals, collections, errors, and tasks.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <Link href="/kode/guide" className={btnDark}>
              <span>Read full guide</span>
              <span aria-hidden="true">›</span>
            </Link>
            <a
              href={`${DOC}/cheatsheet.md`}
              target="_blank"
              rel="noopener noreferrer"
              className={btnLine}
            >
              <span>Cheat sheet</span>
              <span aria-hidden="true">↗</span>
            </a>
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

export function Speed() {
  const benchmarks = [
    { name: "fib(38)", kode: "4 ms", c: "59 ms", go: "145 ms", node: "366 ms", py: "3,115 ms", rss: "1.77 MB" },
    { name: "loop_mod", kode: "12 ms", c: "12 ms", go: "30 ms", node: "52 ms", py: "4,011 ms", rss: "1.77 MB" },
    { name: "mandel", kode: "17 ms", c: "13 ms", go: "15 ms", node: "34 ms", py: "1,062 ms", rss: "1.76 MB" },
    { name: "collatz", kode: "255 ms", c: "221 ms", go: "298 ms", node: "2,249 ms", py: "14,429 ms", rss: "1.76 MB" },
    { name: "sieve", kode: "30 ms", c: "13 ms", go: "22 ms", node: "334 ms", py: "2,020 ms", rss: "13.7 MB" },
  ];

  const highlights = [
    { stat: "1.01×", label: "vs C (-O2) on tight loops" },
    { stat: "295 KB", label: "Release binary size (stripped)" },
    { stat: "1.76 MB", label: "Peak memory (vs Python 14.5 MB, Node 48 MB)" },
    { stat: "0.01×", label: "StringBuilder vs + text concat" },
  ];

  return (
    <Sec id="footprint" label="speed-t">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className={eyebrow}>Speed and size</span>
          <h2 id="speed-t" className={`${h2} mt-3`}>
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
          benchmarks/report.md ↗
        </a>
      </div>

      <p className={lead}>
        Measured on Apple silicon (10 cores) using hyperfine 2.0.0. Kode runs near C speed and uses a fraction of the memory of Node or Python.
      </p>

      <div className="mt-8 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-4">
        {highlights.map((h) => (
          <div key={h.label} className="p-5">
            <div className={`${mono.className} text-2xl font-semibold tracking-tight text-[#7B2FBE] dark:text-[#F5A623]`}>
              {h.stat}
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
                <th className="pb-3 font-semibold text-[#F5A623]">Kode</th>
                <th className="pb-3 font-semibold">C (-O2)</th>
                <th className="pb-3 font-semibold">Go</th>
                <th className="pb-3 font-semibold">Node v24</th>
                <th className="pb-3 font-semibold">Python 3.14</th>
                <th className="pb-3 text-right font-semibold">Kode RSS</th>
              </tr>
            </thead>
            <tbody className={`${mono.className} divide-y divide-white/5`}>
              {benchmarks.map((b) => (
                <tr key={b.name} className="hover:bg-white/[0.02]">
                  <td className="py-3 font-medium text-white">{b.name}</td>
                  <td className="py-3 font-bold text-[#F5A623]">{b.kode}</td>
                  <td className="py-3 text-[#C58BF2]">{b.c}</td>
                  <td className="py-3 text-white/80">{b.go}</td>
                  <td className="py-3 text-white/60">{b.node}</td>
                  <td className="py-3 text-white/40">{b.py}</td>
                  <td className="py-3 text-right text-xs text-[#7FE0C4]">{b.rss}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <p className="mt-4 border-t border-white/10 pt-4 text-xs text-[#BBA6D4]">
          Note: In <code className="font-mono text-[#F5A623]">fib(38)</code>, Kode&apos;s optimizer inlines one recursive step before LLVM; <code className="font-mono text-[#F5A623]">sieve</code> is a known outlier. Full numbers and unoptimized runs are in <code className="font-mono text-[#F5A623]">benchmarks/report.md</code>.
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
      href: `${DOC}/cheatsheet.md`,
      internal: false,
    },
    {
      title: "Language Spec",
      desc: "13 normative chapters covering Kode syntax and semantics.",
      href: `${GH}/tree/main/docs/spec`,
      internal: false,
    },
    {
      title: "Examples",
      desc: "CLI tools, HTTP routing, PostgreSQL, and concurrent workers.",
      href: `${GH}/tree/main/examples`,
      internal: false,
    },
    {
      title: "Error Index",
      desc: "All 96 compiler error codes explained, also via kode explain.",
      href: `${DOC}/errors/index.md`,
      internal: false,
    },
    {
      title: "ADRs & Status",
      desc: "Architecture decisions, platform support, and measured compiler limits.",
      href: `${DOC}/STATUS.md`,
      internal: false,
    },
  ];

  return (
    <Sec id="inside" label="in-t" alt>
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className={eyebrow}>Documentation · v{VERSION}</span>
          <h2 id="in-t" className={`${h2} mt-3`}>
            Everything you need to learn Kode.
          </h2>
        </div>
        <a
          href={`${DOC}/README.md`}
          target="_blank"
          rel="noopener noreferrer"
          onClick={() => trackGithubClick("kode")}
          className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}
        >
          Documentation map ↗
        </a>
      </div>

      <p className={lead}>
        Start with the interactive guide on this site, or jump straight to the specification, examples, and error index on GitHub.
      </p>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] sm:grid-cols-2 sm:divide-x sm:divide-y-0 lg:grid-cols-3">
        {docCards.map((d) =>
          d.internal ? (
            <Link
              key={d.title}
              href={d.href}
              className={`group flex flex-col justify-between p-7 transition-colors hover:bg-[#F9F6FC] dark:hover:bg-white/[0.03] ${focus}`}
            >
              <div>
                <h3 className="flex items-center justify-between text-base font-semibold tracking-tight">
                  <span>{d.title}</span>
                  <span aria-hidden="true" className="text-[#7B2FBE] transition-transform group-hover:translate-x-1 dark:text-[#F5A623]">
                    →
                  </span>
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{d.desc}</p>
              </div>
            </Link>
          ) : (
            <a
              key={d.title}
              href={d.href}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className={`group flex flex-col justify-between p-7 transition-colors hover:bg-[#F9F6FC] dark:hover:bg-white/[0.03] ${focus}`}
            >
              <div>
                <h3 className="flex items-center justify-between text-base font-semibold tracking-tight">
                  <span>{d.title}</span>
                  <span aria-hidden="true" className="text-xs text-[#5B4378] transition-transform group-hover:translate-x-0.5 group-hover:-translate-y-0.5 dark:text-[#BBA6D4]">
                    ↗
                  </span>
                </h3>
                <p className={`mt-2 text-sm leading-relaxed ${muted}`}>{d.desc}</p>
              </div>
            </a>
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
    "kode check service.kode --format=json",
    "kode explain E0220",
    "kode doctor",
    "kode build service.kode --release",
  ];
  return (
    <Sec id="agents" label="ag-t">
      <div className="grid items-center gap-10 lg:grid-cols-2 lg:gap-14">
        <div>
          <span className={eyebrow}>Works with AI tools</span>
          <h2 id="ag-t" className={`${h2} mt-3`}>
            Clear errors for humans and AI agents.
          </h2>
          <p className={lead}>
            JSON error output (<code className="font-mono text-sm">--format=json</code>), 96 documented error codes with hints, and a stdio language server (<code className="font-mono text-sm">kode lsp</code>) let AI coding tools inspect and fix code on their own.
          </p>
          <div className="mt-7 flex flex-wrap gap-3">
            <a
              href={`${GH}/blob/main/AGENTS.md`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className={btnDark}
            >
              <span>Read AGENTS.md</span>
              <span aria-hidden="true">›</span>
            </a>
            <Link href="/kode/guide#cli" className={btnLine}>
              <span>CLI reference</span>
            </Link>
          </div>
        </div>

        <div
          className={`${mono.className} rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] p-6 text-[13.5px] leading-8 text-[#F4ECFC] dark:border-[#F4ECFC]/15 sm:p-8`}
          role="img"
          aria-label="Commands an agent can run: check with JSON output, explain an error code, run doctor, and build"
        >
          {lines.map((l) => (
            <div key={l} className="overflow-x-auto whitespace-nowrap">
              <span className="text-[#F5A623]">$ </span>
              {l}
            </div>
          ))}
          <span
            aria-hidden="true"
            className="mt-1 inline-block h-4 w-2 bg-[#F5A623] motion-safe:animate-pulse"
          />
        </div>
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 6. Install, Setup & Release v0.3.11 Downloads                       */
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
  }
> = {
  mac: {
    label: "macOS",
    note: "Tested on Apple Silicon (arm64). Intel Macs build from source. Compiler-only installer: install.sh.",
    installCmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prereqTitle: "Check your setup",
    prereqCmd: "kode doctor",
    prereqDesc: "If clang/cc is missing, run xcode-select --install, then verify with kode doctor.",
  },
  linux: {
    label: "Linux",
    note: "Tested on x86-64 (.tar.gz and .deb available below). ARM64 builds from source.",
    installCmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prereqTitle: "Check your setup",
    prereqCmd: "kode doctor",
    prereqDesc: "Requires clang 15+ or gcc on PATH. Run kode doctor to verify your compiler and linker.",
  },
  windows: {
    label: "Windows (Preview)",
    note: "Preview: builds run in CI, not yet verified by hand. Installs compiler + LLVM + MinGW-w64.",
    installCmd: "irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex",
    prereqTitle: "Or use Kode-Setup.exe",
    prereqCmd: "kode doctor",
    prereqDesc: "Kode-Setup.exe installs Kode, offers LLVM clang & MinGW-w64 gcc via winget, sets KODE_CLANG/KODE_CC, and runs kode doctor.",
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
    platform: "Windows (x86-64 preview archive)",
    file: `kode-v${VERSION}-windows-x86_64.tar.gz`,
    href: `${GH}/releases/download/v${VERSION}/kode-v${VERSION}-windows-x86_64.tar.gz`,
  },
  {
    platform: "Windows (Guided Installer)",
    file: "Kode-Setup.exe",
    href: `${GH}/releases/latest/download/Kode-Setup.exe`,
  },
];

export function Start() {
  const [os, setOs] = useState<Platform>("mac");
  const current = PLATFORMS[os];

  return (
    <Sec id="start" label="st-t" alt>
      <div className="max-w-3xl">
        <span className={eyebrow}>Install and download · v{VERSION}</span>
        <h2 id="st-t" className={`${h2} mt-3`}>
          How to install, set up, and run Kode.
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

      {/* OS Tabs */}
      <div role="tablist" aria-label="Operating system install instructions" className="mt-8 flex flex-wrap gap-2">
        {(["mac", "linux", "windows"] as Platform[]).map((key) => {
          const active = os === key;
          return (
            <button
              key={key}
              role="tab"
              aria-selected={active}
              onClick={() => setOs(key)}
              className={`rounded-[3px] px-5 py-2.5 text-sm font-medium transition-colors ${
                active
                  ? "bg-[#7B2FBE] text-white"
                  : "border border-[#1E0A33]/15 bg-white text-[#5B4378] hover:border-[#7B2FBE] hover:text-[#1E0A33] dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E] dark:text-[#BBA6D4] dark:hover:text-white"
              } ${focus}`}
            >
              {PLATFORMS[key].label}
            </button>
          );
        })}
      </div>

      {/* Setup Steps Grid */}
      <div
        role="tabpanel"
        className="mt-6 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] lg:grid-cols-2 lg:divide-x lg:divide-y-0"
      >
        <div className="space-y-6 p-7 sm:p-8">
          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
              Step 1 · Install Kode
            </span>
            <p className={`mt-1.5 text-sm ${muted}`}>{current.note}</p>
            <div className="mt-3">
              <Copy text={current.installCmd} />
            </div>
          </div>

          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
              Step 2 · {current.prereqTitle}
            </span>
            <p className={`mt-1.5 text-sm ${muted}`}>{current.prereqDesc}</p>
            <div className="mt-3">
              <Copy text={current.prereqCmd} />
            </div>
          </div>
        </div>

        {/* First Program */}
        <div className="flex flex-col justify-between bg-[#140A20] p-7 text-[#F4ECFC] sm:p-8">
          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#F5A623]`}>
              Step 3 · Write &amp; Run Your First Program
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
              <span>Full install &amp; guide</span>
              <span aria-hidden="true">›</span>
            </Link>
          </div>
        </div>
      </div>

      {/* Official VS Code Extension */}
      <div className="mt-8 flex flex-col justify-between gap-6 border border-[#1E0A33]/10 bg-white p-6 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] lg:flex-row lg:items-center">
        <div className="max-w-xl">
          <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
            Editor Setup · Visual Studio Code
          </span>
          <h3 className="mt-1.5 text-lg font-semibold tracking-tight">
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
          <a
            href="https://marketplace.visualstudio.com/items?itemName=ECOCEE.kode"
            target="_blank"
            rel="noopener noreferrer"
            className={`inline-flex shrink-0 items-center justify-center gap-2 rounded-[3px] bg-[#7B2FBE] px-5 py-3 text-sm font-medium text-white transition-colors hover:bg-[#6522A3] ${focus}`}
          >
            <span>VS Code Marketplace</span>
            <span aria-hidden="true">↗</span>
          </a>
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
            SHA256SUMS.txt ↗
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
      tag: "Beta · Current",
      version: `v${VERSION}`,
      body: "Works today on macOS arm64 and Linux x86-64. Windows preview builds run in CI; features may change before 1.0.",
      current: true,
    },
    {
      tag: "Next",
      version: "v0.4.0-alpha",
      body: "Weak references for cycle safety, bundled LLVM 21.1 toolchain, and expanded standard library.",
      current: false,
    },
    {
      tag: "Goal",
      version: "v1.0",
      body: "Self-hosting compiler written in Kode, verified Windows binaries, and stable v1.0 spec.",
      current: false,
    },
  ];

  return (
    <Sec id="roadmap" label="rm-t">
      <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
        <div>
          <span className={eyebrow}>Beta status and roadmap</span>
          <h2 id="rm-t" className={`${h2} mt-3`}>
            Where Kode is today.
          </h2>
        </div>
        <Link href="/kode/guide#limits" className={`${mono.className} shrink-0 text-xs uppercase tracking-wider ${link}`}>
          Read all limits →
        </Link>
      </div>

      <p className={lead}>
        Kode is beta software developed in the open by Ecocee. Language and tooling work today on macOS and Linux; Windows builds and the self-hosted front end are partial.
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
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 8. FAQ                                                              */
/* ------------------------------------------------------------------ */

export function KodeFAQ() {
  const [openIndex, setOpenIndex] = useState<number | null>(0);

  const faqs = [
    {
      q: "What is Kode and who develops it?",
      a: "Kode is a statically typed language developed by Ecocee (Ernakulam, Kerala, India) that compiles to one native binary with reference-counted memory and no garbage collector.",
    },
    {
      q: "How do I install Kode on macOS, Linux, or Windows?",
      a: "On macOS and Linux, run curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh. On Windows (preview), run irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex or download Kode-Setup.exe.",
    },
    {
      q: "Is Kode production-ready or still in beta?",
      a: "Kode is in beta (v0.3.11). The language and tooling work today on macOS arm64 and Linux x86-64; Windows builds run in CI and have not yet been verified by hand, and the self-hosted compiler is front-end only.",
    },
    {
      q: "What are the current limitations?",
      a: "int is 64-bit signed with wrapping arithmetic, reference-counted cycles currently leak (weak is designed, not implemented), there is no DWARF debug info or C FFI, and package dependencies are path-only. See the full list in the Language Guide.",
    },
    {
      q: "What license is Kode under?",
      a: "Kode is free and open source under the Apache-2.0 license.",
    },
  ];

  return (
    <Sec id="faq" label="faq-heading" alt>
      <span className={eyebrow}>Common questions</span>
      <h2 id="faq-heading" className={`${h2} mt-3`}>
        Frequently asked questions.
      </h2>

      <div className="mt-8 divide-y divide-[#1E0A33]/10 border-y border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10">
        {faqs.map((f, idx) => {
          const isOpen = openIndex === idx;
          return (
            <div key={f.q}>
              <button
                type="button"
                aria-expanded={isOpen}
                onClick={() => setOpenIndex(isOpen ? null : idx)}
                className={`flex w-full items-center justify-between gap-4 py-5 text-left text-base font-medium transition-colors hover:text-[#7B2FBE] dark:hover:text-[#F5A623] ${focus}`}
              >
                <span>{f.q}</span>
                <span className={`${mono.className} shrink-0 text-lg text-[#5B4378] dark:text-[#BBA6D4]`}>
                  {isOpen ? "−" : "+"}
                </span>
              </button>
              {isOpen && (
                <p className={`pb-5 pr-8 text-[15px] leading-relaxed ${muted}`}>
                  {f.a}
                </p>
              )}
            </div>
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
        ["Install guide", `${DOC}/install.md`],
        ["Cheat sheet", `${DOC}/cheatsheet.md`],
        ["Docs map", `${DOC}/README.md`],
        ["Examples", `${GH}/tree/main/examples`],
      ],
    ],
    [
      "Explore",
      [
        ["Why Kode", "/kode#why"],
        ["Benchmarks", "/kode#footprint"],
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
    <footer className={`${sans.className} overflow-hidden border-t border-[#1E0A33]/10 bg-[#140A20] text-[#F4ECFC] dark:border-[#F4ECFC]/10`}>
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
              src="/logo.png"
              alt="Ecocee"
              width={36}
              height={36}
              className="h-[36px] w-[36px] object-contain"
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
  );
}
