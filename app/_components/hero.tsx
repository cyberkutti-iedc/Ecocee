"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { trackGithubClick, trackInstallCopy } from "@/lib/analytics";

/**
 * Kode Hero — Combines Laravel's /php, /go, and /rust hero architecture:
 * - /php: Crisp light canvas, dual-CTA row (Get started > + See examples) paired
 *   with a right-aligned copyable CLI snippet, and a dark textured canvas below.
 * - /go: Clean two-tone editorial subhead and live `now` / `tasks` / `binary`
 *   telemetry bar with vertical playhead.
 * - /rust: Isometric 3D circuit board with glowing central core cube and
 *   animated signal traces in Kode's purple & amber palette.
 */

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH = "https://github.com/ecocee/Kode";
const DOCS = `${GH}/tree/main/docs`;
const REL = `${GH}/releases/latest/download`;

type PlatformOS = "mac" | "linux" | "windows";

const PLATFORM_INFO: Record<
  PlatformOS,
  {
    label: string;
    downloadLabel: string;
    downloadHref: string;
    prompt: string;
    cmd: string;
  }
> = {
  mac: {
    label: "macOS",
    downloadLabel: "Download for macOS",
    downloadHref: `${REL}/kode-v0.3.11-macos-arm64.tar.gz`,
    prompt: "$",
    cmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
  },
  linux: {
    label: "Linux",
    downloadLabel: "Download for Linux",
    downloadHref: `${REL}/kode-v0.3.11-linux-x86_64.tar.gz`,
    prompt: "$",
    cmd: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
  },
  windows: {
    label: "Windows",
    downloadLabel: "Download Kode-Setup.exe",
    downloadHref: `${REL}/Kode-Setup.exe`,
    prompt: "PS>",
    cmd: "irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex",
  },
};

const NAV = [
  { label: "Why Kode", href: "#why" },
  { label: "Docs", href: "/kode/guide" },
  { label: "Examples", href: "#code" },
  { label: "Benchmarks", href: "#footprint" },
  { label: "Community", href: `${GH}/discussions`, external: true },
];

const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B2FBE] dark:focus-visible:outline-[#C58BF2]";
const wrap = "mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10";

/* ------------------------------------------------------------------ */
/* Combo Visual Stage (/php dark canvas + /go telemetry + /rust iso)   */
/* ------------------------------------------------------------------ */

function ComboStage() {
  const [tasks, setTasks] = useState(3);

  useEffect(() => {
    const id = setInterval(() => {
      setTasks((t) => (t >= 6 ? 2 : t + 1));
    }, 2600);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative overflow-hidden border-t border-[#1E0A33]/12 bg-[#140A20] text-[#F4ECFC] dark:border-[#F4ECFC]/12">
      <style>{`
        @keyframes kodeTracePulse {
          0% { stroke-dashoffset: 160; opacity: 0.25; }
          50% { opacity: 1; }
          100% { stroke-dashoffset: 0; opacity: 0.25; }
        }
        @keyframes kodeCoreFloat {
          0%, 100% { transform: translateY(0px); }
          50% { transform: translateY(-6px); }
        }
        @media (prefers-reduced-motion: no-preference) {
          .kode-trace {
            stroke-dasharray: 26 134;
            animation: kodeTracePulse 4s linear infinite;
          }
          .kode-trace-slow {
            stroke-dasharray: 22 138;
            animation: kodeTracePulse 5.5s linear infinite 1.2s;
          }
          .kode-core {
            animation: kodeCoreFloat 4s ease-in-out infinite;
          }
        }
      `}</style>

      {/* /php-inspired subtle monospace texture */}
      <div
        aria-hidden="true"
        className={`${mono.className} pointer-events-none absolute inset-0 select-none overflow-hidden whitespace-pre text-[11px] leading-5 tracking-[0.25em] text-white/[0.035]`}
      >
        {"kode·build·--release·abi·0006·llvm·mir·spawn·await·serve·tls·pg·connect·\n".repeat(14)}
      </div>

      {/* /go-inspired telemetry bar (`now`, `tasks`, `binary`) */}
      <div className={`${wrap} relative z-10 flex items-center justify-between pt-5 text-xs ${mono.className}`}>
        <div className="flex items-center gap-3">
          <span className="bg-[#F4ECFC] px-2 py-0.5 font-semibold text-[#140A20]">
            now
          </span>
          <span className="text-[#BBA6D4]">
            tasks <strong className="font-semibold text-white">0{tasks}</strong>
          </span>
        </div>

        <div className="flex items-center gap-6 text-[#BBA6D4]">
          <span className="hidden sm:inline">
            abi <strong className="font-semibold text-white">0006</strong>
          </span>
          <span>
            binary <strong className="font-semibold text-[#F5A623]">~295 KB</strong>
          </span>
        </div>
      </div>

      {/* Vertical `now` playhead hairline */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 left-[12%] top-0 z-10 w-px bg-white/20 sm:left-[24%]"
      />

      {/* /rust-inspired isometric circuit board + glowing central Kode core */}
      <div className="relative mx-auto max-w-[1200px]">
        <div
          aria-hidden="true"
          className="pointer-events-none absolute left-1/2 top-1/2 h-[180px] w-[320px] -translate-x-1/2 -translate-y-1/2 rounded-full blur-[70px]"
          style={{
            background:
              "radial-gradient(circle, rgba(245,166,35,0.28) 0%, rgba(123,47,190,0.26) 50%, rgba(20,10,32,0) 80%)",
          }}
        />

        <svg
          viewBox="120 40 960 240"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
          role="img"
          aria-label="Kode isometric compiler and runtime architecture"
          className="relative z-0 h-[175px] w-full sm:h-[215px] lg:h-[245px]"
        >
          <defs>
            <pattern id="iso-grid-combo" width="52" height="30" patternUnits="userSpaceOnUse">
              <path
                d="M 26 0 L 52 15 L 26 30 L 0 15 Z"
                fill="none"
                stroke="rgba(197,139,242,0.08)"
                strokeWidth="0.75"
              />
            </pattern>
            <radialGradient id="iso-mask-grad" cx="50%" cy="50%" r="50%">
              <stop offset="0%" stopColor="white" stopOpacity="1" />
              <stop offset="70%" stopColor="white" stopOpacity="0.4" />
              <stop offset="100%" stopColor="white" stopOpacity="0" />
            </radialGradient>
            <mask id="iso-mask-combo">
              <rect x="0" y="0" width="1200" height="320" fill="url(#iso-mask-grad)" />
            </mask>
            <linearGradient id="core-top-c" x1="0" y1="0" x2="1" y2="1">
              <stop offset="0%" stopColor="#FFE082" />
              <stop offset="100%" stopColor="#F5A623" />
            </linearGradient>
            <linearGradient id="core-left-c" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#D97706" />
              <stop offset="100%" stopColor="#7B2FBE" />
            </linearGradient>
            <linearGradient id="core-right-c" x1="0" y1="0" x2="0" y2="1">
              <stop offset="0%" stopColor="#9B57DB" />
              <stop offset="100%" stopColor="#3B0F66" />
            </linearGradient>
          </defs>

          <g mask="url(#iso-mask-combo)">
            <rect x="0" y="0" width="1200" height="320" fill="url(#iso-grid-combo)" />

            {/* Static PCB traces */}
            <g stroke="rgba(197,139,242,0.22)" strokeWidth="1.2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 355 110 L 425 150 L 495 150 L 545 178" />
              <path d="M 275 185 L 365 236 L 455 236 L 545 186" />
              <path d="M 845 110 L 775 150 L 705 150 L 655 178" />
              <path d="M 925 185 L 835 236 L 745 236 L 655 186" />
            </g>

            {/* Animated signal pulses */}
            <g fill="none" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M 355 110 L 425 150 L 495 150 L 545 178" stroke="#F5A623" className="kode-trace" />
              <path d="M 845 110 L 775 150 L 705 150 L 655 178" stroke="#C58BF2" className="kode-trace-slow" />
              <path d="M 275 185 L 365 236 L 455 236 L 545 186" stroke="#C58BF2" className="kode-trace-slow" />
              <path d="M 925 185 L 835 236 L 745 236 L 655 186" stroke="#F5A623" className="kode-trace" />
            </g>
          </g>

          {/* Left Node: Rust Compiler / MIR */}
          <g transform="translate(335, 102)">
            <polygon points="0,-24 48,4 0,32 -48,4" fill="#23123A" stroke="rgba(197,139,242,0.28)" strokeWidth="1" />
            <polygon points="-48,4 0,32 0,42 -48,14" fill="#180B29" />
            <polygon points="48,4 0,32 0,42 48,14" fill="#11071E" />
            <text x="-30" y="-28" fill="rgba(217,200,238,0.65)" fontSize="9.5" fontFamily="monospace">
              RUST · MIR
            </text>
          </g>

          {/* Far-Left Node: Concurrency Tasks */}
          <g transform="translate(245, 180)">
            <polygon points="0,-20 40,3 0,26 -40,3" fill="#23123A" stroke="rgba(197,139,242,0.22)" strokeWidth="1" />
            <polygon points="-40,3 0,26 0,35 -40,12" fill="#180B29" />
            <polygon points="40,3 0,26 0,35 40,12" fill="#11071E" />
          </g>

          {/* Right Node: LLVM / Native */}
          <g transform="translate(865, 102)">
            <polygon points="0,-24 48,4 0,32 -48,4" fill="#23123A" stroke="rgba(197,139,242,0.28)" strokeWidth="1" />
            <polygon points="-48,4 0,32 0,42 -48,14" fill="#180B29" />
            <polygon points="48,4 0,32 0,42 48,14" fill="#11071E" />
            <text x="-18" y="-28" fill="rgba(217,200,238,0.65)" fontSize="9.5" fontFamily="monospace">
              LLVM
            </text>
          </g>

          {/* Far-Right Node: HTTP / PG */}
          <g transform="translate(955, 180)">
            <polygon points="0,-22 44,4 0,30 -44,4" fill="#23123A" stroke="rgba(245,166,35,0.35)" strokeWidth="1" />
            <polygon points="-44,4 0,30 0,39 -44,13" fill="#180B29" />
            <polygon points="44,4 0,30 0,39 44,13" fill="#11071E" />
            <ellipse cx="0" cy="4" rx="18" ry="10.5" fill="#140A20" stroke="#F5A623" strokeWidth="1" />
          </g>

          {/* Central Glowing Kode Core Cube */}
          <g transform="translate(600, 175)">
            <polygon points="0,-36 70,5 0,46 -70,5" fill="#211038" stroke="rgba(245,166,35,0.5)" strokeWidth="1.2" />
            <polygon points="-70,5 0,46 0,60 -70,19" fill="#160926" />
            <polygon points="70,5 0,46 0,60 70,19" fill="#0E051A" />

            <g className="kode-core" transform="translate(0, -12)">
              <polygon points="0,-30 44,-5 0,20 -44,-5" fill="url(#core-top-c)" stroke="rgba(255,255,255,0.5)" strokeWidth="1" />
              <polygon points="-44,-5 0,20 0,52 -44,27" fill="url(#core-left-c)" />
              <polygon points="44,-5 0,20 0,52 44,27" fill="url(#core-right-c)" />
            </g>

            <text x="58" y="-14" fill="#F5A623" fontSize="10" fontFamily="monospace" fontWeight="600">
              v0.3.11
            </text>
          </g>
        </svg>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Hero Component                                                      */
/* ------------------------------------------------------------------ */

export function Hero() {
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [os, setOs] = useState<PlatformOS>("mac");

  useEffect(() => {
    const ua = navigator.userAgent.toLowerCase();
    const plat = (navigator.platform || "").toLowerCase();
    if (ua.includes("win") || plat.includes("win")) {
      setOs("windows");
    } else if (ua.includes("linux") && !ua.includes("android")) {
      setOs("linux");
    } else {
      setOs("mac");
    }
  }, []);

  const activePlatform = PLATFORM_INFO[os];

  const handleCopy = () => {
    navigator.clipboard.writeText(activePlatform.cmd).then(() => {
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    });
    trackInstallCopy();
  };

  return (
    <div
      id="top"
      className={`${sans.className} bg-white text-[#1E0A33] dark:bg-[#12081F] dark:text-[#F4ECFC]`}
    >
      {/* ============================ NAVBAR ============================ */}
      <header className="sticky top-0 z-40 border-b border-[#1E0A33]/10 bg-white/95 backdrop-blur-sm dark:border-[#F4ECFC]/10 dark:bg-[#12081F]/95">
        <div className={`${wrap} flex h-16 items-center justify-between gap-6`}>
          <div className="flex items-center gap-7">
            <Link href="/kode" className={`flex items-center gap-2.5 ${focus}`}>
              <Image
                src="/kode/logo.png"
                alt="Kode"
                width={44}
                height={44}
                className="h-11 w-11 rounded-[6px] object-contain"
                priority
                unoptimized
              />
              <span className="text-[19px] font-semibold tracking-tight">Kode</span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-6 text-[14.5px] lg:flex">
              {NAV.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGithubClick("kode")}
                    className={`text-[#5B4378] transition-colors hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white ${focus}`}
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    className={`text-[#5B4378] transition-colors hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white ${focus}`}
                  >
                    {item.label}
                  </Link>
                )
              )}
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={GH}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className={`hidden rounded-[3px] bg-[#1E0A33] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F] dark:hover:bg-white sm:inline-flex sm:items-center sm:gap-2 ${focus}`}
            >
              <span>Try Kode</span>
              <span aria-hidden="true">›</span>
            </a>

            {/* 2-line minimal mobile toggle */}
            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className={`flex h-9 w-9 flex-col items-center justify-center gap-1.5 lg:hidden ${focus}`}
            >
              <span
                className={`block h-0.5 w-5 bg-current transition-transform ${
                  menuOpen ? "translate-y-1 rotate-45" : ""
                }`}
              />
              <span
                className={`block h-0.5 w-5 bg-current transition-transform ${
                  menuOpen ? "-translate-y-1 -rotate-45" : ""
                }`}
              />
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {menuOpen && (
          <div className="border-t border-[#1E0A33]/10 bg-white px-5 py-4 dark:border-white/10 dark:bg-[#12081F] lg:hidden">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#1E0A33]/10 dark:divide-white/10">
              {NAV.map((item) =>
                item.external ? (
                  <a
                    key={item.label}
                    href={item.href}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => {
                      trackGithubClick("kode");
                      setMenuOpen(false);
                    }}
                    className="py-3 text-base font-medium"
                  >
                    {item.label}
                  </a>
                ) : (
                  <Link
                    key={item.label}
                    href={item.href}
                    onClick={() => setMenuOpen(false)}
                    className="py-3 text-base font-medium"
                  >
                    {item.label}
                  </Link>
                )
              )}
              <div className="pt-4">
                <a
                  href="#start"
                  onClick={() => setMenuOpen(false)}
                  className="flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#1E0A33] px-5 py-3 text-base font-medium text-white dark:bg-[#F4ECFC] dark:text-[#12081F]"
                >
                  <span>Get started</span>
                  <span aria-hidden="true">›</span>
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ============================ HERO ============================ */}
      <section className="flex min-h-[calc(100svh-4rem)] flex-col justify-between">
        <div className={`${wrap} w-full pb-12 pt-16 sm:pt-24 lg:pb-14 lg:pt-28`}>
          <h1 className="max-w-[46rem] text-[clamp(2.5rem,5vw,3.75rem)] font-medium leading-[1.08] tracking-[-0.03em]">
            Write. Compile. Ship.
          </h1>

          {/* Two-tone subhead (/php + /go + /rust) */}
          <p className="mt-5 max-w-[43rem] text-lg leading-[1.6] sm:text-[19px]">
            <strong className="font-medium text-[#1E0A33] dark:text-white">
              A statically typed language by Ecocee that compiles to one native binary.
            </strong>{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">
              No runtime to install, no garbage collector, and a small language that fits on one page. Currently in beta ({" "}
              <a
                href={GH}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className="underline decoration-[#7B2FBE]/50 underline-offset-4 transition-colors hover:text-[#1E0A33] dark:decoration-[#C58BF2]/50 dark:hover:text-white"
              >
                v0.3.11 on GitHub
              </a>
              ).
            </span>
          </p>

          {/* /php Dual CTAs (left) + OS-aware CLI Copy Box (right) */}
          <div className="mt-10 flex flex-col items-stretch justify-between gap-4 lg:flex-row lg:items-center">
            <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
              <a
                href="#start"
                className={`inline-flex w-full items-center justify-center gap-2 rounded-[3px] bg-[#1E0A33] px-6 py-3.5 text-[15px] font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F] dark:hover:bg-white sm:w-auto ${focus}`}
              >
                <span>Get started</span>
                <span aria-hidden="true">›</span>
              </a>
              <a
                href={activePlatform.downloadHref}
                onClick={() => trackGithubClick("kode")}
                className={`inline-flex w-full items-center justify-center rounded-[3px] border border-[#1E0A33]/20 bg-white px-6 py-[13px] text-[15px] font-medium text-[#1E0A33] transition-colors hover:border-[#7B2FBE] dark:border-[#F4ECFC]/20 dark:bg-[#1B0B2E] dark:text-[#F4ECFC] sm:w-auto ${focus}`}
              >
                {activePlatform.downloadLabel}
              </a>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-end gap-2 text-[11px]">
                {(["mac", "linux", "windows"] as PlatformOS[]).map((key) => (
                  <button
                    key={key}
                    type="button"
                    onClick={() => setOs(key)}
                    className={`rounded-[3px] px-2 py-0.5 font-medium transition-colors ${
                      os === key
                        ? "bg-[#7B2FBE]/15 text-[#7B2FBE] dark:bg-[#C58BF2]/20 dark:text-[#C58BF2]"
                        : "text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white"
                    }`}
                  >
                    {PLATFORM_INFO[key].label}
                  </button>
                ))}
              </div>
              <div className="flex items-center justify-between gap-4 rounded-[3px] border border-[#1E0A33]/15 bg-[#FBF8FF] px-4 py-3 dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E]">
                <code className={`${mono.className} flex items-center overflow-x-auto text-[13px] text-[#3B2459] dark:text-[#D9C8EE]`}>
                  <span className="mr-2 shrink-0 font-semibold text-[#7B2FBE] dark:text-[#F5A623]">
                    {activePlatform.prompt}
                  </span>
                  <span className="whitespace-nowrap">{activePlatform.cmd}</span>
                  <span
                    aria-hidden="true"
                    className="ml-1 inline-block h-4 w-1.5 shrink-0 bg-[#F5A623] motion-safe:animate-pulse"
                  />
                </code>
                <button
                  type="button"
                  onClick={handleCopy}
                  aria-label="Copy install command"
                  className={`shrink-0 text-[#5B4378] transition-colors hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white ${focus}`}
                >
                  {copied ? (
                    <span className={`${mono.className} text-xs font-semibold text-[#7B2FBE] dark:text-[#F5A623]`}>
                      Copied
                    </span>
                  ) : (
                    <svg
                      width="15"
                      height="15"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="2"
                      strokeLinecap="round"
                      strokeLinejoin="round"
                      aria-hidden="true"
                    >
                      <rect x="9" y="9" width="13" height="13" rx="2" ry="2" />
                      <path d="M5 15H4a2 2 0 0 1-2-2V4a2 2 0 0 1 2-2h9a2 2 0 0 1 2 2v1" />
                    </svg>
                  )}
                </button>
              </div>
            </div>
          </div>

          <p className="mt-4 text-xs text-[#5B4378] dark:text-[#BBA6D4]">
            Free and open source (Apache-2.0). Needs Rust 1.91+ and a C compiler. Windows support is a preview.
          </p>
        </div>

        {/* /php + /go + /rust Combo Visual Stage */}
        <ComboStage />
      </section>
    </div>
  );
}
