"use client";

import Image from "next/image";
import Link from "next/link";
import { useEffect, useState } from "react";
import { Figtree, JetBrains_Mono } from "next/font/google";
import { motion, useReducedMotion } from "framer-motion";
import { ChevronDown, Menu, X } from "lucide-react";
import { trackGithubClick, trackInstallCopy } from "@/lib/analytics";
import { ChristmasCoutureStage } from "@/components/christmas/ChristmasCoutureStage";
import {
  ExpandingCopyButton,
  MagneticWrap,
  MorphIcon,
  NumberCounter,
  SPRING_PRESS,
  SPRING_SNAPPY,
} from "./motion-primitives";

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

type HeroInstallTab = "mac" | "linux" | "windows" | "agent";

const PLATFORM_INFO: Record<
  HeroInstallTab,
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
    downloadHref: `${REL}/kode-v0.3.18-macos-arm64.tar.gz`,
    prompt: "$",
    cmd: "curl -fsSL https://kode.ecocee.in/setup.sh | sh",
  },
  linux: {
    label: "Linux",
    downloadLabel: "Download for Linux",
    downloadHref: `${REL}/kode-v0.3.18-linux-x86_64.tar.gz`,
    prompt: "$",
    cmd: "curl -fsSL https://kode.ecocee.in/setup.sh | sh",
  },
  windows: {
    label: "Windows",
    downloadLabel: "Download Kode-Setup.exe",
    downloadHref: `${REL}/Kode-Setup.exe`,
    prompt: "PS>",
    cmd: "irm https://kode.ecocee.in/setup.ps1 | iex",
  },
  agent: {
    label: "Coding agent",
    downloadLabel: "Agent setup guide",
    downloadHref: "https://kode.ecocee.in/setup.md",
    prompt: "",
    cmd: "Follow https://kode.ecocee.in/setup.md",
  },
};

const NAV = [
  { label: "Why Kode", href: "#why" },
  { label: "Docs", href: "/kode/guide" },
  { label: "Playground", href: "/kode/playground" },
  { label: "Showcase", href: "/kode/showcase" },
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
        {"kode build --release abi 0006 llvm mir spawn await serve tls pg connect\n".repeat(14)}
      </div>

      {/* /go-inspired telemetry bar (`now`, `tasks`, `binary`) */}
      <div className={`${wrap} relative z-10 flex items-center justify-between pt-5 text-xs ${mono.className}`}>
        <div className="flex items-center gap-3">
          <span className="bg-[#F4ECFC] px-2 py-0.5 font-semibold text-[#140A20]">
            now
          </span>
          <span className="text-[#BBA6D4]">
            tasks{" "}
            <strong className="font-semibold text-white">
              <NumberCounter value={tasks} prefix="0" />
            </strong>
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

      {/* Isometric circuit board */}
      <div className="relative mx-auto max-w-[1200px]">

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
              v0.3.18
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
  const prefersReduced = useReducedMotion();
  const [copied, setCopied] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [os, setOs] = useState<HeroInstallTab>("agent");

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
      <header className="sticky top-0 z-40 border-b border-[#1E0A33]/10 bg-white dark:border-[#F4ECFC]/10 dark:bg-[#12081F]">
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
              <span className="hidden rounded-[3px] border border-[#7B2FBE]/25 bg-[#7B2FBE]/10 px-2 py-0.5 text-[10px] font-semibold uppercase tracking-wider text-[#7B2FBE] dark:border-[#F5A623]/30 dark:bg-[#F5A623]/15 dark:text-[#F5A623] sm:inline-block">
                Winter 2026
              </span>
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
            </a>

            {/* 2-line minimal mobile toggle with icon morph */}
            <motion.button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              whileTap={prefersReduced ? undefined : { scale: 0.94 }}
              transition={SPRING_PRESS}
              className={`flex h-9 w-9 items-center justify-center lg:hidden ${focus}`}
            >
              <MorphIcon iconKey={menuOpen ? "close" : "menu"}>
                {menuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
              </MorphIcon>
            </motion.button>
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
                </a>
              </div>
            </nav>
          </div>
        )}
      </header>

      {/* ============================ HERO ============================ */}
      <section className="relative flex min-h-[calc(100svh-4rem)] flex-col justify-between overflow-hidden">
        {/* Subtle architectural grid backdrop */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 top-0 h-[560px] bg-[linear-gradient(to_right,rgba(30,10,51,0.05)_1px,transparent_1px),linear-gradient(to_bottom,rgba(30,10,51,0.05)_1px,transparent_1px)] bg-[size:44px_44px] [mask-image:radial-gradient(ellipse_75%_70%_at_50%_30%,#000_40%,transparent_100%)] dark:bg-[linear-gradient(to_right,rgba(244,236,252,0.06)_1px,transparent_1px),linear-gradient(to_bottom,rgba(244,236,252,0.06)_1px,transparent_1px)]"
        />

        <div className={`${wrap} relative z-10 flex w-full flex-col items-center pb-12 pt-8 text-center sm:pt-10 lg:pb-14 lg:pt-12`}>
          {/* Top 16:9 Purple Christmas Couture Stage */}
          <div className="mb-10 w-full max-w-[1040px] overflow-hidden rounded-[8px] border border-[#7B2FBE]/25 shadow-xl dark:border-[#C58BF2]/20">
            <ChristmasCoutureStage
              theme="purple"
              ctaLabel="TRY KODE."
              ctaHref="#start"
            />
          </div>

          <div className="mb-7 inline-flex h-24 w-24 items-center justify-center rounded-[22px] border border-[#1E0A33]/12 bg-white shadow-sm dark:border-[#F4ECFC]/15 dark:bg-[#1B0B2E] sm:h-28 sm:w-28">
            <Image
              src="/kode/logo.png"
              alt="Kode"
              width={88}
              height={88}
              className="h-20 w-20 rounded-[14px] object-contain sm:h-[88px] sm:w-[88px]"
              priority
              unoptimized
            />
          </div>

          <h1 className="max-w-[46rem] text-[clamp(2.75rem,6vw,4.5rem)] font-semibold leading-[1.04] tracking-[-0.035em] text-[#1E0A33] dark:text-white">
            Write. Compile. Ship.
          </h1>

          {/* Two-tone subhead */}
          <p className="mt-5 max-w-[42rem] text-[17px] leading-[1.6] sm:text-[19px]">
            <strong className="font-medium text-[#1E0A33] dark:text-white">
              A statically typed language by Ecocee that compiles to one native binary.
            </strong>{" "}
            <span className="text-[#5B4378] dark:text-[#BBA6D4]">
              No runtime to install, no garbage collector, and a small language that fits on one page. Currently in beta ({" "}
              <a
                href={`${GH}/releases/tag/v0.3.18`}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className="underline decoration-[#7B2FBE]/50 underline-offset-4 transition-colors hover:text-[#1E0A33] dark:decoration-[#C58BF2]/50 dark:hover:text-white"
              >
                v0.3.18 on GitHub
              </a>
              ).
            </span>
          </p>

          {/* Centered Get started command dock + CTA */}
          <div className="mt-9 flex w-full max-w-[48rem] flex-col items-center gap-3">
            <div className="flex w-full flex-col items-stretch justify-center gap-3 sm:flex-row sm:items-end">
              <div className="flex flex-1 flex-col items-start gap-1.5">
                <span className="text-[11px] font-medium tracking-wide text-[#5B4378] dark:text-[#BBA6D4]">
                  Get started
                </span>
                <div className="flex h-12 w-full items-center rounded-[6px] border border-[#1E0A33]/15 bg-[#140A20] px-2 text-[#F4ECFC] shadow-sm dark:border-[#F4ECFC]/20">
                  <div className="relative flex shrink-0 items-center">
                    <select
                      aria-label="Select install target"
                      value={os}
                      onChange={(e) => setOs(e.target.value as HeroInstallTab)}
                      className={`h-8 cursor-pointer appearance-none bg-transparent pl-2.5 pr-7 text-[13px] font-medium text-[#F4ECFC] focus:outline-none ${focus}`}
                    >
                      {(["agent", "mac", "linux", "windows"] as HeroInstallTab[]).map((key) => (
                        <option key={key} value={key} className="bg-[#140A20] text-[#F4ECFC]">
                          {PLATFORM_INFO[key].label}
                        </option>
                      ))}
                    </select>
                    <ChevronDown
                      aria-hidden="true"
                      className="pointer-events-none absolute right-2 h-3.5 w-3.5 text-[#BBA6D4]"
                    />
                  </div>

                  <span aria-hidden="true" className="mx-2 h-5 w-px shrink-0 bg-white/15" />

                  <code className={`${mono.className} flex min-w-0 flex-1 items-center overflow-x-auto px-1.5 text-left text-[13px] text-[#E9DDF8]`}>
                    {activePlatform.prompt && (
                      <span className="mr-2 shrink-0 font-semibold text-[#F5A623]">
                        {activePlatform.prompt}
                      </span>
                    )}
                    <span className="whitespace-nowrap">{activePlatform.cmd}</span>
                  </code>

                  <ExpandingCopyButton
                    copied={copied}
                    onClick={handleCopy}
                    ariaLabel="Copy install command"
                    className={`ml-1 shrink-0 rounded-[4px] p-1.5 text-[#BBA6D4] transition-colors hover:bg-white/10 hover:text-white ${focus}`}
                  />
                </div>
              </div>

              <div className="flex shrink-0 items-center gap-2.5">
                <MagneticWrap className="w-full sm:w-auto">
                  <a
                    href={activePlatform.downloadHref}
                    onClick={() => trackGithubClick("kode")}
                    className={`inline-flex h-12 w-full items-center justify-center gap-2 rounded-[6px] border border-[#1E0A33]/20 bg-white px-5 text-[14px] font-medium text-[#1E0A33] transition-colors hover:border-[#7B2FBE] hover:bg-[#FAF8FE] dark:border-[#F4ECFC]/20 dark:bg-[#1B0B2E] dark:text-[#F4ECFC] dark:hover:border-[#C58BF2] sm:w-auto ${focus}`}
                  >
                    <span>{activePlatform.downloadLabel}</span>
                    <span aria-hidden="true">→</span>
                  </a>
                </MagneticWrap>
                <MagneticWrap className="hidden sm:block">
                  <Link
                    href="/kode/guide"
                    className={`inline-flex h-12 items-center justify-center rounded-[6px] bg-[#1E0A33] px-5 text-[14px] font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F] dark:hover:bg-white ${focus}`}
                  >
                    Read the docs
                  </Link>
                </MagneticWrap>
              </div>
            </div>

            <p className="mt-2 max-w-[40rem] text-xs leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
              Free and open source (Apache-2.0). The installer needs nothing pre-installed and installs clang if it is missing. Rust 1.91+ is only needed to build from source. Windows x86-64, macOS arm64, and Linux are supported.
            </p>
          </div>
        </div>

        {/* /php + /go + /rust Combo Visual Stage */}
        <ComboStage />
      </section>
    </div>
  );
}
