import type { Metadata } from "next";
import "./kode.css";
import { Hero } from "../_components/hero";
import { Why, Code, Speed, Inside, Agents, Roadmap, Start, KodeFAQ, Footer } from "../_components/sections";
import { OwlGame } from "../_components/OwlGame";

const URL = "https://ecocee.in/kode";
const TITLE = "Kode — Compiled Language for Cloud & AI | Ecocee";
const DESC = "Open source compiled language by Ecocee. Clean syntax, native LLVM performance, ~295 KB binaries, built-in PostgreSQL, and JSON diagnostics for AI agents.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  keywords: [
    "Kode",
    "Kode programming language",
    "Ecocee",
    "compiled programming language",
    "Python alternative compiled",
    "native binaries",
    "LLVM",
    "Rust compiler",
    "backend language",
    "AI agents programming language",
    "systems programming",
  ],
  authors: [{ name: "Ecocee", url: "https://ecocee.in" }],
  creator: "Ecocee",
  publisher: "Ecocee",
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Kode by Ecocee",
    title: TITLE,
    description: DESC,
    images: [{ url: "https://ecocee.in/og-banner.webp", width: 1200, height: 630, alt: "Kode programming language developed by Ecocee" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://ecocee.in/og-banner.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: { index: true, follow: true, "max-snippet": -1, "max-image-preview": "large" },
  },
};

const softwareSourceCodeSchema = {
  "@context": "https://schema.org",
  "@type": "SoftwareSourceCode",
  name: "Kode",
  description: DESC,
  version: "0.3.11",
  codeRepository: "https://github.com/ecocee/Kode",
  downloadUrl: "https://github.com/ecocee/Kode/releases/tag/v0.3.11",
  programmingLanguage: "Kode",
  runtimePlatform: "macOS arm64, Linux x86-64, Windows x86-64 (preview)",
  operatingSystem: "macOS, Linux, Windows (preview)",
  requirements: "One-line setup via setup.sh / setup.ps1 or Kode-Setup.exe, or Rust 1.91+ and clang 15+ from source",
  license: "https://www.apache.org/licenses/LICENSE-2.0",
  author: {
    "@type": "Organization",
    name: "Ecocee",
    url: "https://ecocee.in",
    email: "info@ecocee.in",
    address: {
      "@type": "PostalAddress",
      addressLocality: "Ernakulam",
      addressRegion: "Kerala",
      addressCountry: "IN",
    },
  },
  creator: {
    "@type": "Organization",
    name: "Ecocee",
    url: "https://ecocee.in",
  },
};

const faqPageSchema = {
  "@context": "https://schema.org",
  "@type": "FAQPage",
  mainEntity: [
    {
      "@type": "Question",
      name: "What is Kode and who develops it?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kode is an ahead-of-time compiled, statically typed programming language developed by Ecocee (Ernakulam, Kerala, India). It combines clean, readable syntax with LLVM native performance and tiny ~295 KB binaries.",
      },
    },
    {
      "@type": "Question",
      name: "How do I install Kode?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "On macOS or Linux, run curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh. On Windows (preview), run irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex or download Kode-Setup.exe from GitHub Releases. All downloads are verified against SHA256SUMS.txt.",
      },
    },
    {
      "@type": "Question",
      name: "How does Kode compare to Python or Go?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kode offers high-level readability similar to Python, but compiles ahead of time via LLVM to standalone native binaries with no interpreter, no VM, and no garbage collector — running compute loops up to 100-300x faster than Python and using ~1.76 MB peak RSS.",
      },
    },
    {
      "@type": "Question",
      name: "What are the requirements to build Kode from source?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Building Kode from source requires Rust 1.91 or newer and clang 15+ (plus a C linker driver such as cc on macOS or gcc on Linux). Run kode doctor to verify your toolchain end-to-end.",
      },
    },
    {
      "@type": "Question",
      name: "Which platforms are supported?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Prebuilt v0.3.11 releases are published for macOS arm64 (tested), Linux x86-64 (tested, tar.gz and .deb), and Windows x86-64 (preview: CI builds not yet verified by hand, plus Kode-Setup.exe). Linux arm64 and macOS Intel build from source.",
      },
    },
    {
      "@type": "Question",
      name: "What license is Kode released under?",
      acceptedAnswer: {
        "@type": "Answer",
        text: "Kode is free and open source under the Apache-2.0 license. Contributions are welcome via GitHub pull requests following CONTRIBUTING.md.",
      },
    },
  ],
};

export default function Page() {
  return (
    <main className="kode min-h-screen antialiased">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([softwareSourceCodeSchema, faqPageSchema]),
        }}
      />
      <Hero />
      <Why />
      <Code />
      <Speed />
      <Inside />
      <Agents />
      <OwlGame />
      <Roadmap />
      <Start />
      <KodeFAQ />
      <Footer />
    </main>
  );
}
