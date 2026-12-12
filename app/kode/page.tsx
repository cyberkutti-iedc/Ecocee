import type { Metadata } from "next";
import Link from "next/link";
import { Inter, JetBrains_Mono } from "next/font/google";
import "./kode.css";
import { getKodeBenchmarks, getKodeStatus } from "@/lib/kode-repo";
import { KodeHeader, KodeFooter } from "../_components/KodeChrome";
import { InstallTabs } from "../_components/KodeHomeClient";
import { CodeBlock } from "./_components/KodeHighlight";

const sans = Inter({ subsets: ["latin"], display: "swap", variable: "--font-sans" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap", variable: "--font-mono" });

const GH = "https://github.com/ecocee/Kode";
const CANONICAL = "https://kode.ecocee.in/";
const TITLE = "Kode Programming Language: statically typed, compiled to native binaries";
const DESC =
  "Kode is a statically typed, ahead-of-time compiled programming language by Ecocee. Compiles via LLVM to native executables with reference-counted memory and no GC.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: CANONICAL },
  openGraph: {
    type: "website",
    url: CANONICAL,
    siteName: "Kode",
    title: TITLE,
    description: DESC,
    images: [
      {
        url: "https://kode.ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Kode Programming Language",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://kode.ecocee.in/og-banner.webp"],
  },
  robots: { index: true, follow: true },
};

const HOME_EXAMPLES = [
  {
    title: "Functions, classes & optionals",
    file: "examples/basics/tour.kode",
    summary:
      "Type inference, default parameters, single-expression functions, classes with named arguments, and optionals with ??.",
    code: `fn add(a: int, b: int = 0) -> int => a + b

class User {
    name: string
    fn greet() -> string => "hi \${self.name}"
}

score: int? = none
u = User(name: "Asha")
print(u.greet(), add(2, 3), score ?? 0)`,
    output: `hi Asha 5 0`,
  },
  {
    title: "Tasks & channels",
    file: "examples/concurrency/pipeline.kode",
    summary:
      "Spawn concurrent tasks that communicate only over typed Channel<T> values with atomic reference counts.",
    code: `fn worker(jobs: Channel<int>, out: Channel<string>) {
    n = recv(jobs)
    send(out, "job \${n}: \${n * n}")
}

jobs: Channel<int> = channel()
out: Channel<string> = channel()
t = spawn worker(jobs, out)
send(jobs, 7)
close(jobs)
await t
print(recv(out))`,
    output: `job 7: 49`,
  },
  {
    title: "Built-in HTTP router",
    file: "examples/web/api.kode",
    summary:
      "Route requests with Router, Request, Response, and serve() backed by the native HTTP/1.1 & rustls runtime.",
    code: `fn health(req: Request) -> Response {
    return Response.text("ok")
}

routes = Router()
routes.get("/health", health)
serve(8080, routes)`,
    output: `listening on http://localhost:8080`,
  },
];

const FAQS = [
  {
    q: "What is Kode and who develops it?",
    a: "Kode is a statically typed, ahead-of-time compiled programming language developed by Ecocee (https://ecocee.in). Its compiler is written in Rust with an LLVM backend, compiling .kode source files into native executables with deterministic reference counting and no garbage collector.",
  },
  {
    q: "Does Kode create standalone native executables?",
    a: "Yes. kode build compiles source files through MIR and LLVM IR and links a static C-ABI runtime archive (ABI 0006, 57 exported extern \"C\" functions). A stripped hello world executable on v0.3.12 measures under 1 MB (983,376 bytes in workspace release profile).",
  },
  {
    q: "How does Kode manage memory?",
    a: "Kode uses deterministic reference counting without a tracing garbage collector. A class field may be declared weak to break reference cycles; unbroken strong cycles leak. KODE_LEAK_CHECK=1 is used in the test suite to verify zero leaks.",
  },
  {
    q: "Is Kode production-ready?",
    a: "Kode v0.3.12 is beta software. macOS arm64 and Linux (glibc) x86-64/arm64 are supported targets; Windows x86-64 is a preview target, there is no DWARF debug info or C FFI yet, and the self-hosted compiler is a front end only.",
  },
  {
    q: "How do I install Kode?",
    a: "Prebuilt releases for macOS and Linux install via setup.sh and require clang/gcc on PATH (Rust is not needed for prebuilt releases). Windows preview installs via setup.ps1 or Kode-Setup.exe. Building from source requires Rust 1.91+ and clang 15+.",
  },
  {
    q: "How does Kode compare with Go and Rust?",
    a: "Unlike Go, Kode uses reference counting rather than a tracing garbage collector. Unlike Rust, Kode does not have borrow-checker lifetimes or C FFI today; it targets a smaller syntax surface. See the reproducible benchmarks section below for measured wall-clock medians and unfavorable cases like sieve (2.41x C).",
  },
];

export default function KodeHomePage() {
  const status = getKodeStatus();
  const benchmarks = getKodeBenchmarks();
  const version = status.facts.Version || "0.3.12";

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "Organization",
      name: "Ecocee",
      url: "https://ecocee.in/",
      sameAs: ["https://github.com/ecocee"],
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
      operatingSystem: "macOS, Linux, Windows (preview)",
      softwareVersion: version,
      license: "https://www.apache.org/licenses/LICENSE-2.0",
      url: CANONICAL,
      downloadUrl: `${GH}/releases/tag/v${version}`,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "FAQPage",
      mainEntity: FAQS.map((item) => ({
        "@type": "Question",
        name: item.q,
        acceptedAnswer: { "@type": "Answer", text: item.a },
      })),
    },
  ];

  return (
    <div className={`${sans.variable} ${mono.variable} kode min-h-screen bg-[#FFFFFF] text-[#09090B] antialiased`}>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <KodeHeader version={version} active="home" />

      <main id="main-content">
        {/* 1. Hero */}
        <section className="border-b border-[#E4E4E7] py-14 sm:py-20">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-12 lg:items-center">
            <div className="lg:col-span-7">
              <h1 className="text-3xl font-bold tracking-tight text-[#09090B] sm:text-5xl">
                Kode Programming Language
              </h1>
              <p className="mt-4 max-w-2xl text-base leading-relaxed text-[#3F3F46] sm:text-lg">
                A statically typed, ahead-of-time compiled language by{" "}
                <a
                  href="https://ecocee.in/"
                  target="_blank"
                  rel="noopener noreferrer"
                  className="underline underline-offset-4 hover:text-[#1D4ED8]"
                >
                  Ecocee
                </a>
                . Kode compiles <code className="font-mono text-sm">.kode</code> files via LLVM into
                standalone native executables with reference-counted memory and no garbage collector.
              </p>

              <p className="mt-4 font-mono text-xs text-[#52525B]">
                Beta v{version} · Runtime ABI 0006 · Supported: macOS arm64 &amp; Linux (glibc) · Preview: Windows x86-64 · Apache-2.0
              </p>

              <div className="mt-7 flex flex-wrap gap-3">
                <a
                  href="#install"
                  className="inline-flex min-h-[44px] items-center rounded-[4px] bg-[#1D4ED8] px-5 text-sm font-medium text-white transition-colors hover:bg-[#1E40AF]"
                >
                  Install
                </a>
                <Link
                  href="/kode/guide"
                  className="inline-flex min-h-[44px] items-center rounded-[4px] border border-[#E4E4E7] bg-[#FFFFFF] px-5 text-sm font-medium text-[#09090B] transition-colors hover:border-[#A1A1AA]"
                >
                  Read the guide
                </Link>
              </div>
            </div>

            <div className="lg:col-span-5">
              <CodeBlock
                filename="examples/basics/hello.kode"
                language="kode"
                code={`// Runs top-level statements directly\nprint("hello, world")`}
                output={`hello, world`}
                showLineNumbers
              />
            </div>
          </div>
        </section>

        {/* 2. OS-tabbed Install Block */}
        <section id="install" className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
              Install Kode v{version}
            </h2>
            <p className="mt-2 max-w-2xl text-sm text-[#52525B]">
              Prebuilt releases install the compiler without needing Rust. Building from source requires Rust 1.91+ and clang 15+.
            </p>
            <div className="mt-6">
              <InstallTabs version={version} />
            </div>
          </div>
        </section>

        {/* 3. Kode at a glance (from status.json) */}
        <section className="border-b border-[#E4E4E7] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
                  Kode at a glance
                </h2>
                <p className="mt-2 text-sm text-[#52525B]">
                  Measured baseline and platform matrix generated from{" "}
                  <code className="font-mono text-xs">docs/site/status.json</code>.
                </p>
              </div>
              <Link href="/kode/status" className="text-sm font-medium text-[#1D4ED8] hover:underline">
                Full status &amp; platform matrix
              </Link>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <div className="overflow-x-auto rounded-[6px] border border-[#E4E4E7]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]">
                      <th className="px-4 py-2.5 font-semibold text-[#09090B]">Measure</th>
                      <th className="px-4 py-2.5 font-semibold text-[#09090B]">Value</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {Object.entries(status.facts).map(([k, v]) => (
                      <tr key={k}>
                        <td className="px-4 py-2.5 font-medium text-[#09090B]">{k}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-[#52525B]">{v}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="overflow-x-auto rounded-[6px] border border-[#E4E4E7]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]">
                      <th className="px-4 py-2.5 font-semibold text-[#09090B]">Platform</th>
                      <th className="px-4 py-2.5 font-semibold text-[#09090B]">Architecture</th>
                      <th className="px-4 py-2.5 font-semibold text-[#09090B]">Status</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {status.platforms.map((p) => (
                      <tr key={`${p.os}-${p.architecture}`}>
                        <td className="px-4 py-2.5 font-medium text-[#09090B]">{p.os}</td>
                        <td className="px-4 py-2.5 font-mono text-xs text-[#52525B]">{p.architecture}</td>
                        <td className="px-4 py-2.5">
                          <span
                            className={`inline-block rounded-[4px] border px-2 py-0.5 font-mono text-[11px] font-medium ${
                              p.status === "supported"
                                ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#15803D]"
                                : "border-[#FED7AA] bg-[#FFF7ED] text-[#C2410C]"
                            }`}
                          >
                            {p.status}
                          </span>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </div>
        </section>

        {/* 4. Three real code examples */}
        <section className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
                  Examples from the repository
                </h2>
                <p className="mt-2 text-sm text-[#52525B]">
                  Verified programs from <code className="font-mono text-xs">examples/</code>.
                </p>
              </div>
              <Link href="/kode/examples" className="text-sm font-medium text-[#1D4ED8] hover:underline">
                Browse all 14 examples
              </Link>
            </div>

            <div className="mt-8 grid gap-8 lg:grid-cols-3">
              {HOME_EXAMPLES.map((ex) => (
                <div key={ex.file} className="flex flex-col">
                  <h3 className="text-base font-semibold text-[#09090B]">{ex.title}</h3>
                  <p className="mt-1.5 text-sm leading-relaxed text-[#52525B]">{ex.summary}</p>
                  <div className="mt-3 flex-1">
                    <CodeBlock
                      filename={ex.file}
                      language="kode"
                      code={ex.code}
                      output={ex.output}
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* 5. Tooling for humans and agents */}
        <section className="border-b border-[#E4E4E7] py-14 sm:py-16">
          <div className="mx-auto grid max-w-[1200px] gap-10 px-4 sm:px-6 lg:grid-cols-2 lg:items-center">
            <div>
              <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
                Tooling for humans and coding agents
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-[#52525B]">
                One binary includes <code className="font-mono">run</code>,{" "}
                <code className="font-mono">build</code>, <code className="font-mono">check</code>,{" "}
                <code className="font-mono">test</code>, <code className="font-mono">fmt</code>,{" "}
                <code className="font-mono">explain</code>, <code className="font-mono">doctor</code>,{" "}
                <code className="font-mono">doc</code>, and <code className="font-mono">lsp</code>.
                Every error carries a stable code across 98 documented diagnostics.
              </p>
              <div className="mt-5 flex flex-wrap gap-4 text-sm">
                <Link href="/kode/errors" className="font-medium text-[#1D4ED8] hover:underline">
                  Browse 98 error codes
                </Link>
                <Link href="/kode/guide/cli-and-compiler" className="font-medium text-[#1D4ED8] hover:underline">
                  CLI reference
                </Link>
              </div>
            </div>

            <CodeBlock
              filename="Terminal"
              language="bash"
              code={`kode check service.kode --format=json\nkode explain E0210\nkode doctor`}
              output={`{"ok":true,"version":"${version}","abi":"0006","diagnostics":[]}\nE0210: int and float mixed without conversion`}
            />
          </div>
        </section>

        {/* 6. Benchmarks with methodology */}
        <section className="border-b border-[#E4E4E7] bg-[#FAFAFA] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
                  Reproducible benchmarks
                </h2>
                <p className="mt-2 max-w-2xl text-sm text-[#52525B]">
                  Median wall-clock (ms) on Darwin 27.2.0 / arm64 (10 cores) via hyperfine 2.0.0 (2 warmups, 5–20 runs).
                  Compiler versions: kode {version}, Apple clang 21.0.0, Go 1.27.2, Node v24.14.0, Python 3.9.6.
                </p>
              </div>
              <Link href="/kode/benchmarks" className="text-sm font-medium text-[#1D4ED8] hover:underline">
                Full report &amp; peak RSS
              </Link>
            </div>

            <div className="mt-6 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF]">
              <table className="w-full border-collapse text-left text-sm">
                <thead>
                  <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs uppercase tracking-wider text-[#52525B]">
                    <th className="px-4 py-3 font-semibold">Program</th>
                    <th className="px-4 py-3 font-semibold text-[#1D4ED8]">Kode (ms)</th>
                    <th className="px-4 py-3 font-semibold">C -O2 (ms)</th>
                    <th className="px-4 py-3 font-semibold">Go (ms)</th>
                    <th className="px-4 py-3 font-semibold">Node (ms)</th>
                    <th className="px-4 py-3 font-semibold">Python (ms)</th>
                    <th className="px-4 py-3 text-right font-semibold">Kode / C</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] font-mono text-xs sm:text-sm">
                  {benchmarks.medianRows.map((row) => (
                    <tr key={row.program}>
                      <td className="px-4 py-3 font-semibold text-[#09090B]">{row.program}</td>
                      <td className="px-4 py-3 font-semibold text-[#1D4ED8]">{row.kodeMs}</td>
                      <td className="px-4 py-3 text-[#52525B]">{row.cMs}</td>
                      <td className="px-4 py-3 text-[#52525B]">{row.goMs}</td>
                      <td className="px-4 py-3 text-[#52525B]">{row.nodeMs}</td>
                      <td className="px-4 py-3 text-[#52525B]">{row.pythonMs}</td>
                      <td className="px-4 py-3 text-right text-[#09090B]">{row.kodeVsC}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>

            <p className="mt-4 text-xs leading-relaxed text-[#52525B]">
              Note: <code className="font-mono">fib</code> is an optimizer inlining artifact (MIR{" "}
              <code className="font-mono">inline_calls</code>), not a language comparison;{" "}
              <code className="font-mono">sieve</code> runs at 2.41× C. See{" "}
              <a
                href={`${GH}/blob/main/benchmarks/run.sh`}
                target="_blank"
                rel="noopener noreferrer"
                className="underline hover:text-[#09090B]"
              >
                benchmarks/run.sh
              </a>{" "}
              and{" "}
              <Link href="/kode/benchmarks" className="underline hover:text-[#09090B]">
                /benchmarks
              </Link>{" "}
              for min/max/stddev and peak RSS.
            </p>
          </div>
        </section>

        {/* 7. Status and limits table */}
        <section className="border-b border-[#E4E4E7] py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <div className="flex flex-wrap items-end justify-between gap-4">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
                  Implemented areas &amp; deliberate limits
                </h2>
                <p className="mt-2 text-sm text-[#52525B]">
                  Pulled directly from <code className="font-mono text-xs">docs/STATUS.md</code>.
                </p>
              </div>
              <Link href="/kode/status" className="text-sm font-medium text-[#1D4ED8] hover:underline">
                Full status page
              </Link>
            </div>

            <div className="mt-6 grid gap-8 lg:grid-cols-2">
              <div className="overflow-x-auto rounded-[6px] border border-[#E4E4E7]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#FAFAFA]">
                      <th className="px-4 py-2.5 font-semibold">Area (Implemented)</th>
                      <th className="px-4 py-2.5 font-semibold">Coverage</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7]">
                    {status.implemented.slice(0, 8).map((item) => (
                      <tr key={item.area}>
                        <td className="px-4 py-2.5 font-medium text-[#09090B]">{item.area}</td>
                        <td className="px-4 py-2.5 text-xs text-[#52525B]">
                          {item.detail.replace(/`/g, "")}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>

              <div className="rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA] p-5">
                <h3 className="text-sm font-semibold text-[#09090B]">
                  Current release limits (v{version})
                </h3>
                <ul className="mt-3 space-y-2 text-sm text-[#3F3F46]">
                  {status.limits.map((lim) => (
                    <li key={lim} className="flex items-start gap-2.5">
                      <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525B]" />
                      <span>{lim.replace(/^\*/, "").replace(/`/g, "")}</span>
                    </li>
                  ))}
                  <li className="flex items-start gap-2.5">
                    <span aria-hidden="true" className="mt-2 h-1.5 w-1.5 shrink-0 rounded-full bg-[#52525B]" />
                    <span>PostgreSQL support is migrating from built-in to the official kode-pg package design (docs/database.md).</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </section>

        {/* 8. FAQ (all answers rendered in SSR HTML) */}
        <section className="py-14 sm:py-16">
          <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
            <h2 className="text-2xl font-semibold tracking-tight text-[#09090B]">
              Frequently asked questions
            </h2>
            <dl className="mt-6 divide-y divide-[#E4E4E7] border-y border-[#E4E4E7]">
              {FAQS.map((item) => (
                <div key={item.q} className="py-5">
                  <dt className="text-base font-semibold text-[#09090B]">{item.q}</dt>
                  <dd className="mt-2 max-w-3xl text-sm leading-relaxed text-[#52525B]">
                    {item.a}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
