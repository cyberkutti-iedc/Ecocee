import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KodeHeader, KodeFooter } from "../../_components/KodeChrome";
import { getKodeSpecChapters, getKodeVersion } from "../../../lib/kode-repo";

export const metadata: Metadata = {
  title: "Language Reference",
  description:
    "Kode language specification chapters covering lexical structure, types, expressions, statements, declarations, generics, concurrency, and standard library.",
  alternates: {
    canonical: "https://kode.ecocee.in/reference",
  },
  openGraph: {
    title: "Language Reference — Kode",
    description:
      "Kode language specification chapters rendered from docs/reference/spec/.",
    url: "https://kode.ecocee.in/reference",
    type: "website",
    images: [{ url: "/kode/logo.png", alt: "Kode Language Reference" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Language Reference — Kode",
    description: "Kode language specification chapters rendered from docs/reference/spec/.",
    images: ["/kode/logo.png"],
  },
};

export default function KodeReferencePage() {
  const version = getKodeVersion();
  const chapters = getKodeSpecChapters();

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
      {
        "@type": "ListItem",
        position: 2,
        name: "Reference",
        item: "https://kode.ecocee.in/reference",
      },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <KodeHeader version={version} active="reference" />

      <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">Reference</li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
            Language specification
          </h1>
          <p className="mt-3 text-base leading-7 text-[#52525B]">
            Normative specification chapters for Kode v{version}, rendered directly from{" "}
            <code className="font-mono text-sm text-[#09090B]">docs/reference/spec/</code> ({chapters.length}{" "}
            chapters).
          </p>
        </div>

        <div className="mt-8 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          {chapters.map((chapter) => (
            <Link
              key={chapter.slug}
              href={`/kode/reference/${chapter.slug}`}
              className="group rounded-[6px] border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#1D4ED8] hover:bg-[#FAFAFA]"
            >
              <div className="font-mono text-xs text-[#52525B]">{chapter.filename}</div>
              <h2 className="mt-1.5 text-base font-semibold text-[#09090B] group-hover:text-[#1D4ED8]">
                {chapter.title}
              </h2>
            </Link>
          ))}
        </div>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
