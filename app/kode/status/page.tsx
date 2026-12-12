import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KodeHeader, KodeFooter } from "../../_components/KodeChrome";
import { MarkdownView } from "../../_components/MarkdownView";
import {
  getKodeStatus,
  getKodeStatusMarkdown,
  getKodeVersion,
} from "../../../lib/kode-repo";

export const metadata: Metadata = {
  title: "Status & Platform Matrix",
  description:
    "Current implementation status, supported platforms, and known limits of Kode, generated directly from docs/site/status.json and docs/STATUS.md.",
  alternates: {
    canonical: "https://kode.ecocee.in/status",
  },
  openGraph: {
    title: "Status & Platform Matrix — Kode",
    description:
      "Current implementation status, supported platforms, and known limits of Kode.",
    url: "https://kode.ecocee.in/status",
    type: "website",
    images: [{ url: "/kode/logo.png", alt: "Kode Status" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Status & Platform Matrix — Kode",
    description:
      "Current implementation status, supported platforms, and known limits of Kode.",
    images: ["/kode/logo.png"],
  },
};

export default function KodeStatusPage() {
  const version = getKodeVersion();
  const status = getKodeStatus();
  const statusMarkdown = getKodeStatusMarkdown();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
      { "@type": "ListItem", position: 2, name: "Status", item: "https://kode.ecocee.in/status" },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <KodeHeader version={version} active="status" />

      <main className="mx-auto max-w-[1000px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">Status</li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
            Implementation status &amp; limits
          </h1>
          <p className="mt-3 text-base leading-7 text-[#52525B]">
            Sourced from{" "}
            <code className="font-mono text-sm text-[#09090B]">docs/site/status.json</code> and{" "}
            <code className="font-mono text-sm text-[#09090B]">docs/STATUS.md</code> for Kode v
            {version}.
          </p>
        </div>

        <section className="mt-8">
          <h2 className="text-lg font-semibold text-[#09090B]">Platform matrix</h2>
          <div className="mt-3 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                <tr>
                  <th className="px-4 py-3">OS</th>
                  <th className="px-4 py-3">Architecture</th>
                  <th className="px-4 py-3">Status</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {status.platforms.map((p) => (
                  <tr key={`${p.os}-${p.architecture}`} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#09090B]">{p.os}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#52525B]">{p.architecture}</td>
                    <td className="px-4 py-3 text-[#27272A]">{p.status}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-[#09090B]">Implemented areas</h2>
          <div className="mt-3 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white">
            <table className="w-full border-collapse text-left text-sm">
              <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
                <tr>
                  <th className="px-4 py-3">Area</th>
                  <th className="px-4 py-3">Detail</th>
                  <th className="px-4 py-3">Evidence</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#E4E4E7]">
                {status.implemented.map((item) => (
                  <tr key={item.area} className="hover:bg-[#FAFAFA]">
                    <td className="px-4 py-3 font-medium text-[#09090B] whitespace-nowrap">
                      {item.area}
                    </td>
                    <td className="px-4 py-3 text-[#27272A]">{item.detail}</td>
                    <td className="px-4 py-3 font-mono text-xs text-[#52525B]">{item.evidence}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>

        <section className="mt-10">
          <h2 className="text-lg font-semibold text-[#09090B]">Current limits</h2>
          <ul className="mt-3 list-disc space-y-2 rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA] py-4 pr-5 pl-9 text-sm leading-6 text-[#27272A]">
            {status.limits.map((lim) => (
              <li key={lim}>{lim}</li>
            ))}
          </ul>
        </section>

        {statusMarkdown && (
          <section className="mt-12 border-t border-[#E4E4E7] pt-8">
            <div className="mb-4 flex items-center justify-between gap-4">
              <h2 className="text-lg font-semibold text-[#09090B]">Full docs/STATUS.md</h2>
              <a
                href="https://github.com/ecocee/Kode/blob/main/docs/STATUS.md"
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs text-[#1D4ED8] hover:underline"
              >
                View on GitHub
              </a>
            </div>
            <MarkdownView content={statusMarkdown} skipFirstH1 />
          </section>
        )}
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
