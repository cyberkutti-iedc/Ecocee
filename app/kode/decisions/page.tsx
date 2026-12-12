import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KodeHeader, KodeFooter } from "../../_components/KodeChrome";
import { getKodeAdrs, getKodeVersion } from "../../../lib/kode-repo";

export const metadata: Metadata = {
  title: "Architecture Decision Records",
  description:
    "Architecture Decision Records (ADRs) documenting Kode language, compiler, runtime, and tooling design choices.",
  alternates: {
    canonical: "https://kode.ecocee.in/decisions",
  },
  openGraph: {
    title: "Architecture Decision Records — Kode",
    description:
      "Design decisions for the Kode compiler, memory model, runtime ABI, and syntax.",
    url: "https://kode.ecocee.in/decisions",
    type: "website",
    images: [{ url: "/kode/logo.png", alt: "Kode ADRs" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Architecture Decision Records — Kode",
    description:
      "Design decisions for the Kode compiler, memory model, runtime ABI, and syntax.",
    images: ["/kode/logo.png"],
  },
};

export default function KodeDecisionsPage() {
  const version = getKodeVersion();
  const adrs = getKodeAdrs();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Decisions",
        item: "https://kode.ecocee.in/decisions",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <KodeHeader version={version} active="decisions" />

      <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">Decisions</li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
            Architecture Decision Records
          </h1>
          <p className="mt-3 text-base leading-7 text-[#52525B]">
            {adrs.length} Architecture Decision Records rendered from{" "}
            <code className="font-mono text-sm text-[#09090B]">docs/adr/</code>.
          </p>
        </div>

        <ul className="mt-8 divide-y divide-[#E4E4E7] rounded-[6px] border border-[#E4E4E7] bg-white">
          {adrs.map((adr) => (
            <li key={adr.slug}>
              <Link
                href={`/kode/decisions/${adr.slug}`}
                className="flex flex-col gap-1 px-4 py-3.5 hover:bg-[#FAFAFA] sm:flex-row sm:items-center sm:justify-between"
              >
                <span className="font-medium text-[#09090B] hover:text-[#1D4ED8]">
                  {adr.title}
                </span>
                <span className="font-mono text-xs text-[#52525B]">{adr.filename}</span>
              </Link>
            </li>
          ))}
        </ul>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
