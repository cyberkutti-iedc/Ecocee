"use client";

import Image from "next/image";
import Link from "next/link";
import { useState, type ReactNode } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { CodeTabs, Copy } from "./client";
import { trackGithubClick } from "@/lib/analytics";

/**
 * Kode landing page sections below hero.tsx.
 * Full-width editorial sections in simple, clear English,
 * unified with hero.tsx's architectural Swiss-grid style and Kode's purple & amber palette.
 */

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH = "https://github.com/ecocee/Kode";
const DOC = `${GH}/blob/main/docs`;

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
/* 1. Why Kode                                                         */
/* ------------------------------------------------------------------ */

export function Why() {
  const pillars = [
    {
      title: "Simple to read and write.",
      body: "Clean syntax with type inference, optionals (?. and ??), pattern matching, and closures. Easy to pick up if you know Python or JavaScript.",
      accent: "bg-[#7B2FBE]",
    },
    {
      title: "Fast, tiny native files.",
      body: "Compiles directly to machine code with LLVM. A release build is ~295 KB with no virtual machine, no runtime to install, and no GC pauses.",
      accent: "bg-[#F5A623]",
    },
    {
      title: "Made for people and AI.",
      body: "Every compiler error has a clear numeric code (96 codes total), a plain hint, and JSON output so both humans and AI agents can fix issues fast.",
      accent: "bg-[#5B4BD6]",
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
          Created by Ecocee for cloud backends, command-line tools, and AI-assisted coding.
        </p>
      </div>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {pillars.map((p) => (
          <div key={p.title} className="p-8">
            <span className={`block h-1 w-7 ${p.accent}`} />
            <h3 className="mt-5 text-lg font-semibold tracking-tight">{p.title}</h3>
            <p className={`mt-2.5 text-[15px] leading-relaxed ${muted}`}>{p.body}</p>
          </div>
        ))}
      </div>
    </Sec>
  );
}

/* ------------------------------------------------------------------ */
/* 2. Code Examples                                                    */
/* ------------------------------------------------------------------ */

export function Code() {
  return (
    <Sec id="code" label="code-t" alt>
      <div className="grid gap-10 lg:grid-cols-[0.75fr_1.5fr] lg:gap-16">
        <div>
          <span className={eyebrow}>Code tour</span>
          <h2 id="code-t" className={`${h2} mt-3`}>
            See how Kode looks.{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">Try real examples.</span>
          </h2>
          <p className={lead}>
            Browse working programs from{" "}
            <a className={link} href={`${GH}/tree/main/examples`} target="_blank" rel="noopener noreferrer">
              examples/
            </a>
            {" "}or check the{" "}
            <a className={link} href={`${DOC}/cheatsheet.md`} target="_blank" rel="noopener noreferrer">
              one-page cheat sheet
            </a>
            .
          </p>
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
/* 4. What Ships Today (v0.3.7 Features from docs/STATUS.md)           */
/* ------------------------------------------------------------------ */

export function Inside() {
  const features = [
    {
      title: "Core & Data",
      items: "64-bit int, float, bool, string, bytes; lists [T], maps {string: T}, slicing, sort, StringBuilder, classes with interfaces, enums with payloads, and try / catch / finally.",
    },
    {
      title: "Web, TLS & PostgreSQL",
      items: "Built-in HTTP/1.1 server, Router, HTTP client, TLS via rustls, and a native PostgreSQL client with SCRAM-SHA-256 and connection pooling (pg.pool).",
    },
    {
      title: "Packages & Cross-Compile",
      items: "kode.toml, kode.lock, path dependencies, plus prebuilt runtime packs for macOS arm64, Linux x86-64/arm64 (gnu & musl), and Windows x86-64.",
    },
  ];

  return (
    <Sec id="inside" label="in-t" alt>
      <span className={eyebrow}>What is included in v0.3.10</span>
      <h2 id="in-t" className={`${h2} mt-3`}>
        Everything built into one tool.
      </h2>
      <p className={lead}>
        No extra web frameworks or database drivers needed. Kode includes the compiler, standard library, formatter, test runner, and language server.
      </p>

      <div className="mt-10 grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] lg:grid-cols-3 lg:divide-x lg:divide-y-0">
        {features.map((f) => (
          <div key={f.title} className="p-8">
            <h3 className="text-lg font-semibold tracking-tight">{f.title}</h3>
            <p className={`mt-2.5 text-[14.5px] leading-relaxed ${muted}`}>{f.items}</p>
          </div>
        ))}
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
    "kode explain E0201",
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
            JSON error output, 96 documented error codes with hints, and a built-in LSP server (<code className="font-mono text-sm">kode lsp</code>) let AI coding tools inspect and fix code on their own.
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
            <a
              href={`${GH}/tree/main/docs`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className={btnLine}
            >
              <span>Read the docs</span>
              <span aria-hidden="true">↗</span>
            </a>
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
/* 6. Install, Setup & How to Use (macOS, Linux, Windows)              */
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
    note: "Full setup for Apple Silicon (arm64). Installs Kode and checks your C toolchain (compiler-only: install.sh).",
    installCmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prereqTitle: "Check your setup",
    prereqCmd: "kode doctor",
    prereqDesc: "If clang/cc is missing, run xcode-select --install, then verify with kode doctor.",
  },
  linux: {
    label: "Linux",
    note: "Full setup for x86-64 (.tar.gz and .deb also available below). ARM64 builds from source.",
    installCmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prereqTitle: "Check your setup",
    prereqCmd: "kode doctor",
    prereqDesc: "Requires clang 15+ or gcc on PATH. Run kode doctor to verify the compiler and linker.",
  },
  windows: {
    label: "Windows (Preview)",
    note: "One-line PowerShell setup (installs Kode + LLVM + MinGW-w64), or download Kode-Setup.exe for a guided window.",
    installCmd: "irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex",
    prereqTitle: "Or use the GUI installer",
    prereqCmd: "kode doctor",
    prereqDesc: "Kode-Setup.exe installs Kode, offers LLVM clang & MinGW-w64 gcc via winget, sets KODE_CLANG/KODE_CC, and runs kode doctor.",
  },
};

const VERSION = "0.3.10";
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

        {/* How to use Kode */}
        <div className="flex flex-col justify-between bg-[#140A20] p-7 text-[#F4ECFC] sm:p-8">
          <div>
            <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#F5A623]`}>
              Step 3 · Write &amp; Run Your First Program
            </span>
            <p className="mt-2 text-sm text-[#BBA6D4]">
              Create a file or a new package, run it in one command, or build a standalone binary:
            </p>
            <div className="mt-4 space-y-2.5">
              <Copy text='printf "print(\"hello world\")\n" > hello.kode' />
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
            <a
              href={`${DOC}/install.md`}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className="inline-flex items-center gap-2 rounded-[3px] border border-white/25 px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-white/10"
            >
              <span>Full install guide</span>
              <span aria-hidden="true">↗</span>
            </a>
          </div>
        </div>
      </div>

      {/* Published Assets Table */}
      <div className="mt-8 border border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#1E0A33]/10 px-6 py-4 dark:border-[#F4ECFC]/10">
          <h3 className="text-sm font-semibold tracking-tight">
            Release v{VERSION} Downloads
          </h3>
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
/* 7. Roadmap                                                          */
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
      tag: "Current",
      version: "v0.3.10",
      body: "LLVM native backend, ~295 KB binaries, setup.sh/ps1 & Kode-Setup.exe, bytes, try/catch/finally, HTTP/TLS, PostgreSQL, and 96 error codes.",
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
      body: "Self-hosting compiler written in Kode, full cross-compilation packs, and stable v1.0 spec.",
      current: false,
    },
  ];

  return (
    <Sec id="roadmap" label="rm-t">
      <span className={eyebrow}>Roadmap</span>
      <h2 id="rm-t" className={`${h2} mt-3`}>
        Where Kode is going.
      </h2>
      <p className={lead}>
        Developed in the open by Ecocee — from early prototype to a self-hosting v1.0 release.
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
      a: "Kode is a compiled, statically typed programming language developed by Ecocee (Ernakulam, Kerala, India). It pairs easy-to-read syntax with LLVM native speed and ~295 KB binaries.",
    },
    {
      q: "How do I install Kode on macOS, Linux, or Windows?",
      a: "On macOS and Linux, run curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh. On Windows (preview), run irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex or download Kode-Setup.exe.",
    },
    {
      q: "What else do I need to compile Kode programs?",
      a: "You need a C compiler/linker: xcode-select --install on macOS, clang 15+ or gcc on Linux, or MinGW-w64 gcc on Windows. Run kode doctor anytime to check your setup.",
    },
    {
      q: "How does Kode compare to Python, Node, Go, or C?",
      a: "Kode reads cleanly like Python or JS, but compiles to native code like C and Go — running tight loops at ~1.01× of C (-O2) while using ~1.76 MB of memory.",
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
        ["Documentation", `${GH}/tree/main/docs`],
        ["Install guide", `${DOC}/install.md`],
        ["Cheat sheet", `${DOC}/cheatsheet.md`],
        ["Examples", `${GH}/tree/main/examples`],
      ],
    ],
    [
      "Explore",
      [
        ["Why Kode", "#why"],
        ["Benchmarks", "#footprint"],
        ["Install & setup", "#start"],
        ["Roadmap", "#roadmap"],
      ],
    ],
    [
      "Community",
      [
        ["GitHub repository", GH],
        ["Releases", `${GH}/releases`],
        ["Discussions", `${GH}/discussions`],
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
                width={36}
                height={36}
                className="h-9 w-9 object-contain"
              />
              <span className="text-xl font-semibold tracking-tight text-white">Kode</span>
            </Link>

            <p className="mt-4 max-w-sm text-sm leading-relaxed text-[#BBA6D4]">
              A compiled, statically typed programming language developed by{" "}
              <Link href="/" className="text-[#F5A623] underline underline-offset-4 hover:text-white">
                Ecocee
              </Link>
              . Built for cloud backends and AI agents.
            </p>

            <div className={`${mono.className} mt-6 flex flex-wrap items-center gap-2 text-xs`}>
              <span className="rounded-[3px] border border-white/15 px-2.5 py-1 text-[#D9C8EE]">Apache-2.0</span>
              <span className="rounded-[3px] border border-white/15 px-2.5 py-1 text-[#F5A623]">v0.3.10</span>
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
            <p className="text-xs text-[#8E78A5]">Kode is released under the Apache-2.0 license.</p>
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
