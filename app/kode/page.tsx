import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./kode-landing.css";
import cliFixtures from "../../content/kode-cli-fixtures.json";
import { KodeHeader, KodeFooter } from "../_components/KodeChrome";
import { InstallTabs } from "../_components/KodeHomeClient";
import { KodeHeroOwl } from "../_components/KodeHeroOwl";
import { KodeHeroStage } from "../_components/KodeHeroStage";
import { KodeScaleStory } from "../_components/KodeScaleStory";
import { KodeBreakIt, type BreakItMutation } from "../_components/KodeBreakIt";
import {
  KodeLanguageScrollStory,
  KodeToolingScrollStory,
} from "../_components/KodeScrollStories";
import { KodeBenchmarksSection } from "../_components/KodeBenchmarksSection";
import { AnimatedStatNumber } from "../_components/KodeMotionPrimitives";
import { MagneticWrap } from "../_components/motion-primitives";
import {
  getKodeBenchmarks,
  getKodeStatus,
  getKodeVersion,
} from "../../lib/kode-repo";
import { fetchApprovedShowcaseProjects } from "../../lib/kode-showcase";

const spaceGrotesk = Space_Grotesk({
  subsets: ["latin"],
  weight: ["500", "600", "700"],
  display: "swap",
  variable: "--font-kode-display",
});

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  display: "swap",
  variable: "--font-kode-sans",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  display: "swap",
  variable: "--font-kode-mono",
});

const CANONICAL = "https://kode.ecocee.in/";

export const metadata: Metadata = {
  title: {
    absolute: "Kode Programming Language — Statically Typed, Native Binaries",
  },
  description:
    "Kode is a statically typed, ahead-of-time compiled programming language by Ecocee. One .kode file compiles via LLVM to a 295 KB native executable with reference-counted memory and no garbage collector.",
  alternates: {
    canonical: CANONICAL,
  },
  openGraph: {
    type: "website",
    url: CANONICAL,
    siteName: "Kode",
    title: "Kode Programming Language — Write. Compile. Ship.",
    description:
      "Statically typed, ahead-of-time compiled via LLVM to single native executables with deterministic reference counting and structured JSON diagnostics.",
    images: [{ url: "/kode/logo.png", alt: "Kode Programming Language" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Kode Programming Language — Write. Compile. Ship.",
    description:
      "Statically typed, ahead-of-time compiled via LLVM to single native executables with deterministic reference counting.",
    images: ["/kode/logo.png"],
  },
};

const FAQ_ITEMS = [
  {
    q: "What is Kode?",
    a: "Kode is a statically typed, ahead-of-time compiled programming language developed by Ecocee. It compiles .kode source files through a Rust compiler front end and LLVM into standalone native executables with no runtime to install.",
  },
  {
    q: "Who develops Kode?",
    a: "Kode is developed and maintained by Ecocee (https://ecocee.in/) as an Apache-2.0 open-source project at github.com/ecocee/Kode.",
  },
  {
    q: "How does Kode manage memory?",
    a: "Kode uses deterministic reference counting verified at compile time on MIR, with no stop-the-world garbage collector. Cyclic references are not reclaimed automatically; weak references are designed in the spec but not yet implemented.",
  },
  {
    q: "Is Kode production-ready?",
    a: "Kode is currently in beta (v0.3.12, Runtime ABI 0006). macOS arm64 and Linux x86-64 builds are tested, while Windows x86-64 is a CI-built preview target. Language features and standard library APIs may change before 1.0.",
  },
  {
    q: "Do I need Rust installed to use Kode?",
    a: "No, if you install a prebuilt release via setup.sh, setup.ps1, or Kode-Setup.exe (for supported architectures). Building from source requires Rust 1.91+ and a C compiler (clang 15+ or gcc).",
  },
  {
    q: "How does Kode compare with Go and Rust?",
    a: "Like Go and Rust, Kode compiles ahead-of-time to native binaries. Unlike Go, Kode has no garbage collector; unlike Rust, Kode uses automatic reference counting without lifetime annotations. Go and Rust are mature ecosystems with package registries; Kode is a beta language with path-based dependencies and no C FFI yet.",
  },
];

export default async function KodeHomePage() {
  const version = getKodeVersion();
  const status = getKodeStatus();
  const benchmarks = getKodeBenchmarks();
  const showcaseProjects = await fetchApprovedShowcaseProjects();

  const mutations = cliFixtures.mutations as BreakItMutation[];
  const failingE0220 = mutations.find((m) => m.id === "e0220") ?? mutations[1];
  const validFix = mutations.find((m) => m.id === "valid") ?? mutations[0];

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Ecocee",
      url: "https://ecocee.in/",
      sameAs: ["https://github.com/ecocee/Kode"],
    },
    {
      "@context": "https://schema.org",
      "@type": "WebSite",
      name: "Kode",
      url: CANONICAL,
      publisher: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "SoftwareApplication",
      name: "Kode",
      applicationCategory: "DeveloperApplication",
      operatingSystem: "macOS, Linux, Windows",
      softwareVersion: version,
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      url: CANONICAL,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQ_ITEMS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: {
          "@type": "Answer",
          text: item.a,
        },
      })),
    },
  ];

  return (
    <div
      className={`kode-landing-root min-h-screen ${spaceGrotesk.variable} ${inter.variable} ${jetbrainsMono.variable}`}
      style={{
        fontFamily: "var(--font-kode-sans), system-ui, -apple-system, sans-serif",
      }}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <KodeHeader version={version} active="home" variant="violet" />

      <main>
        {/* 1. PAPER (#F8F6FF) HERO + OWL + SCROLL-COMPRESSED BINARY */}
        <section className="kode-surface-paper pt-12 pb-20 sm:pt-16 sm:pb-28">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="grid gap-8 lg:grid-cols-[1fr_auto] lg:items-start">
              <div>
                <h1
                  className="kode-launch-h1 kode-text-ink font-bold text-[var(--kode-ink)]"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  Write.
                  <br />
                  Compile.
                  <br />
                  <span className="kode-accent-gradient-text">Ship.</span>
                </h1>
              </div>

              <div className="flex items-center gap-4 lg:pt-3">
                <KodeHeroOwl className="h-24 w-24 shrink-0 sm:h-28 sm:w-28" />
              </div>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-[1.2fr_0.8fr] lg:items-end">
              <p className="max-w-2xl text-xl leading-[1.55] text-[var(--kode-muted-paper)] sm:text-2xl">
                Kode is a statically typed language by{" "}
                <a
                  href="https://ecocee.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="kode-text-ink font-semibold text-[var(--kode-ink)] underline decoration-[var(--kode-violet)] decoration-2 underline-offset-4"
                >
                  Ecocee
                </a>{" "}
                that compiles via LLVM into one small native binary—reference-counted memory, no
                garbage collector, and JSON diagnostics built in.
              </p>

              <div className="flex flex-wrap items-center gap-3 lg:justify-end">
                <MagneticWrap>
                  <a
                    href="#install"
                    className="kode-btn-primary inline-flex min-h-[52px] items-center justify-center rounded-[10px] px-7 text-sm font-semibold"
                  >
                    Install Kode
                  </a>
                </MagneticWrap>
                <MagneticWrap>
                  <Link
                    href="/kode/guide"
                    className="kode-text-ink inline-flex min-h-[52px] items-center justify-center rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-paper-card)] px-7 text-sm font-semibold text-[var(--kode-ink)] transition-colors hover:border-[var(--kode-violet)] hover:text-[var(--kode-violet-text)]"
                  >
                    Read the guide
                  </Link>
                </MagneticWrap>
              </div>
            </div>

            <p className="mt-6 text-sm text-[var(--kode-muted-paper)]">
              Beta v{version} · Runtime ABI 0006 · Supported on macOS arm64 and Linux x86-64 ·
              Windows x86-64 preview · Apache-2.0
            </p>

            <KodeHeroStage />

            {/* Developer-measured metrics (from benchmarks/report.md) */}
            <div className="mt-10 grid grid-cols-2 gap-6 border-t border-[var(--kode-border)] pt-8 sm:grid-cols-4">
              <div>
                <div
                  className="kode-text-ink text-3xl font-bold text-[var(--kode-ink)] sm:text-4xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={295} suffix=" KB" />
                </div>
                <p className="mt-1 text-sm text-[var(--kode-muted-paper)]">
                  Stripped hello binary (301,928 bytes)
                </p>
              </div>
              <div>
                <div
                  className="kode-text-ink text-3xl font-bold text-[var(--kode-ink)] sm:text-4xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  1.7 ms
                </div>
                <p className="mt-1 text-sm text-[var(--kode-muted-paper)]">
                  Median binary start-up time
                </p>
              </div>
              <div>
                <div
                  className="kode-text-ink text-3xl font-bold text-[var(--kode-ink)] sm:text-4xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={1776} suffix=" KB" />
                </div>
                <p className="mt-1 text-sm text-[var(--kode-muted-paper)]">
                  Peak RSS on loop_mod (~1.7 MB)
                </p>
              </div>
              <div>
                <div
                  className="kode-text-ink text-3xl font-bold text-[var(--kode-ink)] sm:text-4xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={75} suffix=" ms" />
                </div>
                <p className="mt-1 text-sm text-[var(--kode-muted-paper)]">
                  Release build time on loop_mod
                </p>
              </div>
            </div>
          </div>
        </section>

        {/* 2. DEEP PURPLE (#3B1D8F) FULL-BLEED INSTALL */}
        <section id="install" className="kode-surface-purple py-24 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="max-w-2xl">
              <h2
                className="kode-section-h2 font-bold text-white"
                style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
              >
                Install Kode v{version}.
              </h2>
              <p className="mt-4 text-[17px] leading-[1.65] text-[var(--kode-purple-soft)]">
                Prebuilt archives install without Rust. Building from source requires Rust 1.91+
                and a C compiler (clang 15+ or gcc). Verify with{" "}
                <code className="font-mono text-sm font-semibold text-white">kode doctor</code>.
              </p>
            </div>

            <div className="mt-8">
              <InstallTabs version={version} />
            </div>
          </div>
        </section>

        {/* 3. INK (#0E0A1F) SCALE STORY: PEAK MEMORY */}
        <KodeScaleStory />

        {/* 4. DEEP PURPLE (#3B1D8F) "BREAK IT" INTERACTIVE DIAGNOSTICS */}
        <KodeBreakIt mutations={mutations} capturedWith={cliFixtures.capturedWith} />

        {/* 5. PAPER (#F8F6FF) PINNED LANGUAGE TOUR */}
        <KodeLanguageScrollStory />

        {/* 6. DEEP PURPLE (#3B1D8F) AGENTS & TOOLING SPLIT-SCREEN */}
        <KodeToolingScrollStory
          capturedWith={cliFixtures.capturedWith}
          failingCode={failingE0220.code}
          failingJson={failingE0220.jsonCheck.stdout || failingE0220.jsonCheck.stderr}
          fixedCode={validFix.code}
          fixedOutput={validFix.runValid?.stdout || "guest / Asha"}
          explainOutput={cliFixtures.explainE0220.stdout}
        />

        {/* 7. INK (#0E0A1F) HONEST BENCHMARKS */}
        <KodeBenchmarksSection
          rows={benchmarks.medianRows}
          environment={benchmarks.environment}
        />

        {/* 8. PAPER (#F8F6FF) STATUS, LIMITS & REAL SHOWCASE */}
        <section id="status" className="kode-surface-paper py-24 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-[1.1fr_0.9fr]">
              <div>
                <h2
                  className="kode-section-h2 kode-text-ink font-bold text-[var(--kode-ink)]"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  Honest beta status.
                </h2>
                <p className="mt-4 text-[17px] leading-[1.65] text-[var(--kode-muted-paper)]">
                  Sourced from <code className="font-mono text-sm">docs/site/status.json</code>.
                  These limits are deliberate in v{version}.
                </p>

                <div className="mt-8 overflow-x-auto rounded-[12px] border border-[var(--kode-border)] bg-[var(--kode-paper-card)]">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-[var(--kode-border)] font-mono text-xs text-[var(--kode-muted-paper)]">
                      <tr>
                        <th className="px-4 py-3">OS</th>
                        <th className="px-4 py-3">Arch</th>
                        <th className="px-4 py-3">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--kode-border)]">
                      {status.platforms.map((p) => (
                        <tr key={`${p.os}-${p.architecture}`}>
                          <td className="px-4 py-3 font-semibold">{p.os}</td>
                          <td className="px-4 py-3 font-mono text-xs text-[var(--kode-muted-paper)]">
                            {p.architecture}
                          </td>
                          <td className="px-4 py-3 text-xs">{p.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <ul className="mt-6 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--kode-muted-paper)]">
                  {status.limits.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>

                <div className="mt-6">
                  <Link
                    href="/kode/status"
                    className="text-sm font-semibold text-[var(--kode-violet-text)] hover:underline"
                  >
                    Full status &amp; platform matrix →
                  </Link>
                </div>
              </div>

              {/* Built with Kode Showcase */}
              <div className="rounded-[14px] border border-[var(--kode-border)] bg-[var(--kode-paper-card)] p-7">
                <div className="flex items-baseline justify-between gap-4">
                  <h3
                    className="kode-text-ink text-2xl font-bold text-[var(--kode-ink)]"
                    style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                  >
                    Built with Kode
                  </h3>
                  <Link
                    href="/kode/showcase"
                    className="text-sm font-semibold text-[var(--kode-violet-text)] hover:underline"
                  >
                    View showcase →
                  </Link>
                </div>

                {showcaseProjects.length > 0 ? (
                  <div className="mt-6 space-y-4">
                    {showcaseProjects.slice(0, 3).map((proj) => (
                      <article
                        key={proj.id}
                        className="rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-paper)] p-5"
                      >
                        <div className="flex items-center justify-between font-mono text-xs text-[var(--kode-muted-paper)]">
                          <span>{proj.category}</span>
                          <span>Kode {proj.kodeVersion}</span>
                        </div>
                        <h4 className="kode-text-ink mt-1.5 text-lg font-semibold text-[var(--kode-ink)]">
                          {proj.name}
                        </h4>
                        <p className="mt-1.5 text-sm leading-6 text-[var(--kode-muted-paper)]">
                          {proj.description}
                        </p>
                        <div className="mt-3 flex items-center justify-between text-xs">
                          <span className="font-mono text-[var(--kode-muted-paper)]">
                            by {proj.contributor.name}
                          </span>
                          <a
                            href={proj.repoUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="font-semibold text-[var(--kode-violet-text)] hover:underline"
                          >
                            GitHub →
                          </a>
                        </div>
                      </article>
                    ))}
                  </div>
                ) : (
                  <p className="mt-4 text-sm leading-6 text-[var(--kode-muted-paper)]">
                    No approved projects are currently synced from{" "}
                    <code className="font-mono text-xs">ecocee/kode-showcase</code>.
                  </p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* 9. INK (#0E0A1F) FAQ + CLOSING CTA */}
        <section id="faq" className="kode-surface-ink py-24 sm:py-28">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
              <div>
                <h2
                  className="kode-section-h2 font-bold text-[#F8F6FF]"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  Direct answers.
                </h2>
                <p className="mt-4 text-base leading-7 text-[var(--kode-muted-ink)]">
                  Explore the{" "}
                  <Link href="/kode/guide" className="text-[var(--kode-violet-soft)] underline">
                    guide
                  </Link>
                  ,{" "}
                  <Link href="/kode/reference" className="text-[var(--kode-violet-soft)] underline">
                    language specification
                  </Link>
                  , and{" "}
                  <Link href="/kode/decisions" className="text-[var(--kode-violet-soft)] underline">
                    ADRs
                  </Link>
                  .
                </p>
              </div>

              <dl className="divide-y divide-[var(--kode-border-ink)] rounded-[12px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-6">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="py-5">
                    <dt className="text-base font-semibold text-[#F8F6FF]">{item.q}</dt>
                    <dd className="mt-2 text-sm leading-6 text-[var(--kode-purple-soft)]">
                      {item.a}
                    </dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="kode-surface-purple mt-16 flex flex-col items-start justify-between gap-6 rounded-[14px] border border-[var(--kode-border-ink)] p-8 sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2
                  className="text-3xl font-bold text-white sm:text-4xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  Compile your first binary.
                </h2>
                <p className="mt-2 text-sm font-medium text-[var(--kode-purple-soft)]">
                  Install Kode v{version} or browse all official programs.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <MagneticWrap>
                  <a
                    href="#install"
                    className="kode-btn-primary inline-flex min-h-[48px] items-center justify-center rounded-[8px] px-6 text-sm font-semibold"
                  >
                    Install v{version}
                  </a>
                </MagneticWrap>
                <MagneticWrap>
                  <Link
                    href="/kode/examples"
                    className="inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-white/40 bg-[var(--kode-ink)] px-6 text-sm font-semibold text-[#F8F6FF] hover:border-white"
                  >
                    Browse examples
                  </Link>
                </MagneticWrap>
              </div>
            </div>
          </div>
        </section>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
