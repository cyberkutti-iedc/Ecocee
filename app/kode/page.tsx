import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { Space_Grotesk, Inter, JetBrains_Mono } from "next/font/google";
import "./kode-landing.css";
import { KodeHeader, KodeFooter } from "../_components/KodeChrome";
import { InstallTabs } from "../_components/KodeHomeClient";
import { KodeHeroStage } from "../_components/KodeHeroStage";
import {
  KodeLanguageScrollStory,
  KodeToolingScrollStory,
} from "../_components/KodeScrollStories";
import { KodeBenchmarksSection } from "../_components/KodeBenchmarksSection";
import { AnimatedStatNumber } from "../_components/KodeMotionPrimitives";
import {
  getKodeAdrs,
  getKodeBenchmarks,
  getKodeErrors,
  getKodeSpecChapters,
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
    "Kode is a statically typed, ahead-of-time compiled programming language by Ecocee. One .kode file compiles via LLVM to a standalone native executable with reference-counted memory and no garbage collector.",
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
  const errorCount = getKodeErrors().length;
  const specCount = getKodeSpecChapters().length;
  const adrCount = getKodeAdrs().length;
  const showcaseProjects = await fetchApprovedShowcaseProjects();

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

  const bentoTiles = [
    {
      eyebrow: "Single binary",
      title: "983,376 bytes stripped",
      body: "Measured on examples/basics/hello.kode in Cargo.toml (< 1 MB). Zero external runtime or VM required at deploy time.",
      snippet: `$ kode build hello.kode\n$ ls -lh hello\n-rwxr-xr-x  960K  hello`,
    },
    {
      eyebrow: "No GC",
      title: "Deterministic reference counting",
      body: "Cross-block MIR ownership verification inserts retains and releases statically without stop-the-world pauses.",
      snippet: `// Reclaimed deterministically on scope exit\nu = User(name: "Asha")\nprint(u.greet())`,
    },
    {
      eyebrow: "Stable diagnostics",
      title: `${errorCount} indexed error codes`,
      body: "Every compiler error has a stable E0xxx code you can look up offline with kode explain or on the web.",
      snippet: `$ kode explain E0220\nE0220: A value that may be none cannot be used directly.`,
    },
    {
      eyebrow: "Concurrency",
      title: "Tasks and typed channels",
      body: "Spawn lightweight tasks and pass typed messages across Channel<T> with await and idempotent close.",
      snippet: `jobs: Channel<int> = channel()\nt = spawn produce(jobs)\nprint(recv(jobs)); await t`,
    },
    {
      eyebrow: "Web & Data",
      title: "Built-in HTTP · kode-pg package",
      body: "HTTP server and JSON helpers ship in the standard library; PostgreSQL moved to the official kode-pg package design in v0.3.12.",
      snippet: `import "std/http"\n// PostgreSQL: official package design (docs/database.md)`,
    },
    {
      eyebrow: "Agent-ready",
      title: "Machine-readable --format=json",
      body: "kode check --format=json and kode lsp give editors and coding agents exact spans, codes, and fix hints.",
      snippet: `[{"severity":"error","code":"E0220","line":2,"column":12}]`,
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

      <KodeHeader version={version} active="home" variant="ember" />

      <main>
        {/* 1. HERO + INTERACTIVE PIPELINE STAGE */}
        <section className="kode-grid-bg border-b border-[var(--kode-border)] pt-12 pb-20 sm:pt-16 sm:pb-24">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            {/* Honest beta status bar */}
            <div className="kode-hero-stagger-1 inline-flex flex-wrap items-center gap-2 rounded-[6px] border border-[var(--kode-border)] bg-[var(--kode-surface)] px-3 py-1.5 font-mono text-xs text-[var(--kode-muted)]">
              <span className="inline-block h-2 w-2 rounded-full bg-[#FF5B1F]" aria-hidden="true" />
              <span className="font-semibold text-[var(--kode-text)]">Beta v{version}</span>
              <span aria-hidden="true">·</span>
              <span>Runtime ABI 0006</span>
              <span aria-hidden="true">·</span>
              <span>macOS arm64 &amp; Linux x86-64</span>
              <span aria-hidden="true">·</span>
              <span>Windows x86-64 (preview)</span>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-[1.35fr_0.9fr] lg:items-end">
              <h1
                className="kode-hero-h1 kode-hero-stagger-2 font-bold text-[var(--kode-text)]"
                style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
              >
                Write.
                <br />
                Compile.
                <br />
                <span className="text-[var(--kode-ember-text)]">Ship native.</span>
              </h1>

              <div className="kode-hero-stagger-3 space-y-5">
                <p className="text-[17px] leading-[1.65] text-[var(--kode-muted)] sm:text-[18px]">
                  Kode is a statically typed language by{" "}
                  <a
                    href="https://ecocee.in/"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="font-medium text-[var(--kode-text)] underline decoration-[var(--kode-border)] underline-offset-4 hover:decoration-[#FF5B1F]"
                  >
                    Ecocee
                  </a>{" "}
                  that compiles via LLVM into one small native executable—reference-counted memory,
                  no garbage collector, and structured JSON diagnostics.
                </p>

                <div className="flex flex-wrap items-center gap-3">
                  <a
                    href="#install"
                    className="kode-press inline-flex min-h-[48px] items-center justify-center rounded-[8px] bg-[#0B0D10] px-6 text-sm font-semibold text-white hover:bg-[#1E222B] dark:bg-[#FF5B1F] dark:text-[#0B0D10] dark:hover:bg-[#FF733F]"
                  >
                    Install Kode
                  </a>
                  <Link
                    href="/kode/guide"
                    className="kode-press inline-flex min-h-[48px] items-center justify-center rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface)] px-6 text-sm font-semibold text-[var(--kode-text)] hover:border-[#0B0D10] dark:hover:border-[#FF5B1F]"
                  >
                    Read the guide
                  </Link>
                </div>
              </div>
            </div>

            {/* Interactive 5-stage pipeline */}
            <div className="kode-hero-stagger-4">
              <KodeHeroStage />
            </div>

            {/* Server-rendered key facts strip (smooth count-up enhancement) */}
            <div className="mt-8 grid grid-cols-2 gap-4 sm:grid-cols-4">
              <div className="rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-4">
                <div
                  className="text-2xl font-bold text-[var(--kode-text)] sm:text-3xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={errorCount} />
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--kode-muted)]">
                  Indexed error codes
                </div>
              </div>
              <div className="rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-4">
                <div
                  className="text-2xl font-bold text-[var(--kode-text)] sm:text-3xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={specCount} />
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--kode-muted)]">
                  Spec chapters
                </div>
              </div>
              <div className="rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-4">
                <div
                  className="text-2xl font-bold text-[var(--kode-text)] sm:text-3xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={adrCount} />
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--kode-muted)]">
                  Published ADRs
                </div>
              </div>
              <div className="rounded-[8px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-4">
                <div
                  className="text-2xl font-bold text-[var(--kode-text)] sm:text-3xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  <AnimatedStatNumber target={57} />
                </div>
                <div className="mt-1 font-mono text-xs text-[var(--kode-muted)]">
                  Runtime ABI 0006 exports
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 2. OS-AWARE INSTALL */}
        <section id="install" className="bg-[var(--kode-surface)] py-20">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                Installation
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
                Install Kode v{version} in one command
              </h2>
              <p className="mt-3 text-base leading-7 text-[var(--kode-muted)]">
                Prebuilt binaries ship for macOS arm64, Linux x86-64, and Windows x86-64 (preview).
                Verify with <code className="font-mono text-sm">kode doctor</code> after install.
              </p>
            </div>

            <div className="mt-8">
              <InstallTabs version={version} />
            </div>
          </div>
        </section>

        {/* 3. BENTO GRID: WHY KODE */}
        <section
          id="why"
          className="border-t border-[var(--kode-border)] bg-[var(--kode-surface-raised)] py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="max-w-2xl">
              <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                Why Kode
              </p>
              <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
                Native speed with zero runtime overhead
              </h2>
            </div>

            <div className="mt-10 grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {bentoTiles.map((tile) => (
                <article
                  key={tile.eyebrow}
                  className="kode-bento-card flex flex-col justify-between rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-6"
                >
                  <div>
                    <span className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                      {tile.eyebrow}
                    </span>
                    <h3 className="mt-2 text-xl font-semibold tracking-tight text-[var(--kode-text)]">
                      {tile.title}
                    </h3>
                    <p className="mt-2 text-sm leading-6 text-[var(--kode-muted)]">
                      {tile.body}
                    </p>
                  </div>
                  <pre className="mt-5 overflow-x-auto rounded-[6px] border border-[#252A34] bg-[#0B0D10] p-3.5 font-mono text-xs leading-5 text-[#F4F5F7]">
                    <code>{tile.snippet}</code>
                  </pre>
                </article>
              ))}
            </div>
          </div>
        </section>

        {/* 4. SCROLL STORY 1: LANGUAGE IN REAL CODE */}
        <KodeLanguageScrollStory />

        {/* 5. SCROLL STORY 2: TOOLING FOR HUMANS & AGENTS */}
        <KodeToolingScrollStory />

        {/* 6. BENCHMARKS (ANIMATED + HONEST METHODOLOGY) */}
        <KodeBenchmarksSection
          rows={benchmarks.medianRows}
          environment={benchmarks.environment}
        />

        {/* 7. STATUS & LIMITS */}
        <section
          id="status"
          className="border-t border-[var(--kode-border)] bg-[var(--kode-surface-raised)] py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                  Honest status
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
                  What works today and where the limits are
                </h2>
                <p className="mt-3 text-base leading-7 text-[var(--kode-muted)]">
                  Generated from <code className="font-mono text-sm">docs/site/status.json</code>.
                  Kode is beta software; these boundaries are intentional in v{version}.
                </p>
              </div>
              <Link
                href="/kode/status"
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--kode-ember-text)] hover:underline"
              >
                Full status &amp; platform matrix →
              </Link>
            </div>

            <div className="mt-10 grid gap-6 lg:grid-cols-2">
              {/* Platform & Implemented summary */}
              <div className="rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-6">
                <h3 className="text-base font-semibold text-[var(--kode-text)]">
                  Platform matrix
                </h3>
                <div className="mt-4 overflow-x-auto">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-[var(--kode-border)] font-mono text-xs text-[var(--kode-muted)]">
                      <tr>
                        <th className="py-2 pr-3">OS</th>
                        <th className="py-2 pr-3">Arch</th>
                        <th className="py-2">Status</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[var(--kode-border)]">
                      {status.platforms.map((p) => (
                        <tr key={`${p.os}-${p.architecture}`}>
                          <td className="py-2.5 pr-3 font-medium">{p.os}</td>
                          <td className="py-2.5 pr-3 font-mono text-xs text-[var(--kode-muted)]">
                            {p.architecture}
                          </td>
                          <td className="py-2.5 text-xs">{p.status}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>

              {/* Known limits */}
              <div className="rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-6">
                <h3 className="text-base font-semibold text-[var(--kode-text)]">
                  Known limits in v{version}
                </h3>
                <ul className="mt-4 list-disc space-y-2 pl-5 text-sm leading-6 text-[var(--kode-muted)]">
                  {status.limits.map((lim) => (
                    <li key={lim}>{lim}</li>
                  ))}
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 8. BUILT WITH KODE (REAL SHOWCASE PROJECTS) */}
        <section
          id="showcase"
          className="border-t border-[var(--kode-border)] bg-[var(--kode-surface)] py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-col gap-4 sm:flex-row sm:items-end sm:justify-between">
              <div className="max-w-2xl">
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                  Community showcase
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)] sm:text-4xl">
                  Built with Kode
                </h2>
                <p className="mt-3 text-base leading-7 text-[var(--kode-muted)]">
                  Approved projects from{" "}
                  <a
                    href="https://github.com/ecocee/kode-showcase"
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-[var(--kode-ember-text)] underline underline-offset-4"
                  >
                    ecocee/kode-showcase
                  </a>
                  .
                </p>
              </div>
              <Link
                href="/kode/showcase"
                className="inline-flex min-h-[44px] items-center text-sm font-medium text-[var(--kode-ember-text)] hover:underline"
              >
                Open showcase →
              </Link>
            </div>

            {showcaseProjects.length > 0 ? (
              <div className="mt-8 grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {showcaseProjects.slice(0, 3).map((proj) => (
                  <article
                    key={proj.id}
                    className="kode-bento-card flex flex-col justify-between rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface-raised)] p-6"
                  >
                    <div>
                      <div className="flex items-center justify-between gap-2 font-mono text-xs text-[var(--kode-muted)]">
                        <span>{proj.category}</span>
                        <span>Kode {proj.kodeVersion}</span>
                      </div>
                      <h3 className="mt-2 text-lg font-semibold text-[var(--kode-text)]">
                        {proj.name}
                      </h3>
                      <p className="mt-2 text-sm leading-6 text-[var(--kode-muted)]">
                        {proj.description}
                      </p>
                    </div>
                    <div className="mt-5 flex items-center justify-between border-t border-[var(--kode-border)] pt-4 text-xs">
                      <span className="font-mono text-[var(--kode-muted)]">
                        by {proj.contributor.name}
                      </span>
                      <a
                        href={proj.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="font-medium text-[var(--kode-ember-text)] hover:underline"
                      >
                        GitHub →
                      </a>
                    </div>
                  </article>
                ))}
              </div>
            ) : (
              <div className="mt-8 rounded-[10px] border border-dashed border-[var(--kode-border)] bg-[var(--kode-surface-raised)] p-8">
                <p className="text-sm text-[var(--kode-muted)]">
                  No approved projects are currently returned from{" "}
                  <code className="font-mono text-xs">ecocee/kode-showcase</code>. Submit a Pull
                  Request with your project metadata and screenshot to be featured.
                </p>
              </div>
            )}
          </div>
        </section>

        {/* 9. FAQ (ALL ANSWERS IN SSR HTML) + CLOSING INSTALL CTA */}
        <section
          id="faq"
          className="border-t border-[var(--kode-border)] bg-[var(--kode-surface-raised)] py-20"
        >
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="grid gap-12 lg:grid-cols-[0.8fr_1.4fr]">
              <div>
                <p className="font-mono text-xs font-semibold uppercase tracking-wider text-[var(--kode-ember-text)]">
                  FAQ
                </p>
                <h2 className="mt-2 text-3xl font-semibold tracking-tight text-[var(--kode-text)]">
                  Direct answers
                </h2>
                <p className="mt-3 text-sm leading-6 text-[var(--kode-muted)]">
                  Explore the{" "}
                  <Link href="/kode/guide" className="text-[var(--kode-ember-text)] underline">
                    language guide
                  </Link>
                  ,{" "}
                  <Link href="/kode/reference" className="text-[var(--kode-ember-text)] underline">
                    specification
                  </Link>
                  , or{" "}
                  <Link href="/kode/decisions" className="text-[var(--kode-ember-text)] underline">
                    ADRs
                  </Link>
                  .
                </p>
              </div>

              <dl className="divide-y divide-[var(--kode-border)] rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface)] px-6">
                {FAQ_ITEMS.map((item) => (
                  <div key={item.q} className="py-5">
                    <dt className="text-base font-semibold text-[var(--kode-text)]">{item.q}</dt>
                    <dd className="mt-2 text-sm leading-6 text-[var(--kode-muted)]">{item.a}</dd>
                  </div>
                ))}
              </dl>
            </div>

            {/* Closing CTA */}
            <div className="mt-16 flex flex-col items-start justify-between gap-6 rounded-[12px] border border-[#252A34] bg-[#0B0D10] p-8 text-[#F4F5F7] sm:flex-row sm:items-center sm:p-10">
              <div>
                <h2
                  className="text-2xl font-bold text-white sm:text-3xl"
                  style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
                >
                  Ready to compile your first binary?
                </h2>
                <p className="mt-2 text-sm text-[#9CA3AF]">
                  Install Kode v{version} or walk through the Getting Started guide.
                </p>
              </div>
              <div className="flex flex-wrap gap-3">
                <a
                  href="#install"
                  className="kode-press inline-flex min-h-[44px] items-center justify-center rounded-[8px] bg-[#FF5B1F] px-5 text-sm font-semibold text-[#0B0D10] hover:bg-[#FF733F]"
                >
                  Install v{version}
                </a>
                <Link
                  href="/kode/examples"
                  className="kode-press inline-flex min-h-[44px] items-center justify-center rounded-[8px] border border-[#252A34] bg-[#14171D] px-5 text-sm font-semibold text-white hover:border-[#FF5B1F]"
                >
                  Browse examples
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 10. FOOTER */}
      <KodeFooter version={version} />
    </div>
  );
}
