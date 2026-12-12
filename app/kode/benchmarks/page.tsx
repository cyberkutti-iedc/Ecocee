import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KodeHeader, KodeFooter } from "../../_components/KodeChrome";
import { getKodeBenchmarks, getKodeVersion } from "../../../lib/kode-repo";

export const metadata: Metadata = {
  title: "Benchmarks & Methodology",
  description:
    "Reproducible Kode benchmark results comparing native Kode binaries against C, Go, Node.js, and Python from benchmarks/report.md.",
  alternates: {
    canonical: "https://kode.ecocee.in/benchmarks",
  },
  openGraph: {
    title: "Benchmarks & Methodology — Kode",
    description:
      "Reproducible wall-clock and RSS measurements from benchmarks/report.md in the Kode repository.",
    url: "https://kode.ecocee.in/benchmarks",
    type: "website",
    images: [{ url: "/kode/logo.png", alt: "Kode Benchmarks" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Benchmarks & Methodology — Kode",
    description:
      "Reproducible wall-clock and RSS measurements from benchmarks/report.md in the Kode repository.",
    images: ["/kode/logo.png"],
  },
};

export default function KodeBenchmarksPage() {
  const version = getKodeVersion();
  const benchmarks = getKodeBenchmarks();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Benchmarks",
        item: "https://kode.ecocee.in/benchmarks",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <KodeHeader version={version} active="benchmarks" />

      <main className="mx-auto max-w-[1100px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">Benchmarks</li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
            Benchmarks &amp; methodology
          </h1>
          <p className="mt-3 text-base leading-7 text-[#52525B]">
            Verbatim numbers from{" "}
            <a
              href="https://github.com/ecocee/Kode/blob/main/benchmarks/report.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D4ED8] underline decoration-[#BFDBFE] underline-offset-4 hover:decoration-[#1D4ED8]"
            >
              benchmarks/report.md
            </a>{" "}
            measured with{" "}
            <a
              href="https://github.com/ecocee/Kode/blob/main/benchmarks/run.sh"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D4ED8] underline decoration-[#BFDBFE] underline-offset-4 hover:decoration-[#1D4ED8]"
            >
              benchmarks/run.sh
            </a>
            . Includes unfavorable results such as <code className="font-mono text-sm">sieve</code>{" "}
            (2.41x C) and notes that <code className="font-mono text-sm">fib</code> reflects an
            LLVM constant-folding/inlining artifact rather than general throughput.
          </p>
        </div>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-[#09090B]">Test environment &amp; versions</h2>
          <div className="mt-3 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <tbody className="divide-y divide-[#E4E4E7]">
                {benchmarks.environment.map((row) => (
                  <tr key={row.key} className="hover:bg-[#FAFAFA]">
                    <th className="w-48 bg-[#FAFAFA] px-4 py-2.5 font-medium text-[#52525B]">
                      {row.key}
                    </th>
                    <td className="px-4 py-2.5 font-mono text-xs text-[#09090B]">{row.value}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          {benchmarks.provenance.length > 0 && (
            <ul className="mt-3 list-disc space-y-1 pl-5 text-xs leading-5 text-[#52525B]">
              {benchmarks.provenance.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-[#09090B]">
            Median wall-clock time (milliseconds, lower is better)
          </h2>
          <div className="mt-3 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                <tr>
                  <th className="px-4 py-3">Program</th>
                  <th className="px-4 py-3">Kode</th>
                  <th className="px-4 py-3">C (-O2)</th>
                  <th className="px-4 py-3">Go</th>
                  <th className="px-4 py-3">Node.js</th>
                  <th className="px-4 py-3">Python</th>
                  <th className="px-4 py-3">Kode / C</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7] font-mono text-[13px]">
                {benchmarks.medianRows.map((row) => (
                  <tr key={row.program} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#09090B]">{row.program}</td>
                    <td className="px-4 py-3 text-[#09090B]">{row.kodeMs} ms</td>
                    <td className="px-4 py-3 text-[#52525B]">{row.cMs} ms</td>
                    <td className="px-4 py-3 text-[#52525B]">{row.goMs} ms</td>
                    <td className="px-4 py-3 text-[#52525B]">{row.nodeMs} ms</td>
                    <td className="px-4 py-3 text-[#52525B]">{row.pythonMs} ms</td>
                    <td className="px-4 py-3 text-[#1D4ED8]">{row.kodeVsC}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        {benchmarks.unoptimizedRows.length > 0 && (
          <section className="mt-10">
            <h2 className="text-lg font-semibold text-[#09090B]">
              Default build vs optimized flags (loop_mod)
            </h2>
            <div className="mt-3 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
              <table className="w-full border-collapse text-left text-sm">
                <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                  <tr>
                    <th className="px-4 py-3">Build</th>
                    <th className="px-4 py-3">Median</th>
                    <th className="px-4 py-3">Peak RSS</th>
                    <th className="px-4 py-3">vs opt=none</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#E4E4E7] font-mono text-[13px]">
                  {benchmarks.unoptimizedRows.map((row) => (
                    <tr key={row.build} className="hover:bg-[#FAFAFA]">
                      <td className="px-4 py-3 text-[#09090B]">{row.build}</td>
                      <td className="px-4 py-3 text-[#27272A]">{row.medianMs}</td>
                      <td className="px-4 py-3 text-[#27272A]">{row.peakRss}</td>
                      <td className="px-4 py-3 text-[#1D4ED8]">{row.vsOptNone}</td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>
        )}

        {benchmarks.details.length > 0 && (
          <section className="mt-12 space-y-8">
            <h2 className="text-lg font-semibold text-[#09090B]">
              Per-program spread and peak RSS
            </h2>
            {benchmarks.details.map((group) => (
              <div key={group.program}>
                <h3 className="font-mono text-sm font-semibold text-[#09090B]">
                  {group.program}
                </h3>
                <div className="mt-2 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
                  <table className="w-full border-collapse text-left text-sm">
                    <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                      <tr>
                        <th className="px-4 py-2.5">Runtime</th>
                        <th className="px-4 py-2.5">Median</th>
                        <th className="px-4 py-2.5">Min</th>
                        <th className="px-4 py-2.5">Max</th>
                        <th className="px-4 py-2.5">Stddev</th>
                        <th className="px-4 py-2.5">Peak RSS</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-[#E4E4E7] font-mono text-[13px]">
                      {group.rows.map((r) => (
                        <tr key={r.runtime} className="hover:bg-[#FAFAFA]">
                          <td className="px-4 py-2.5 font-medium text-[#09090B]">{r.runtime}</td>
                          <td className="px-4 py-2.5 text-[#27272A]">{r.medianMs}</td>
                          <td className="px-4 py-2.5 text-[#52525B]">{r.minMs}</td>
                          <td className="px-4 py-2.5 text-[#52525B]">{r.maxMs}</td>
                          <td className="px-4 py-2.5 text-[#52525B]">{r.stdDevMs}</td>
                          <td className="px-4 py-2.5 text-[#27272A]">{r.peakRss}</td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            ))}
          </section>
        )}
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
