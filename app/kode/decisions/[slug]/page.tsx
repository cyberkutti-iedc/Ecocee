import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KodeHeader, KodeFooter } from "../../../_components/KodeChrome";
import { MarkdownView } from "../../../_components/MarkdownView";
import { getKodeAdrBySlug, getKodeAdrs, getKodeVersion } from "../../../../lib/kode-repo";

export async function generateStaticParams() {
  return getKodeAdrs().map((adr) => ({ slug: adr.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const adr = getKodeAdrBySlug(slug);
  if (!adr) return { title: "ADR Not Found" };

  const canonical = `https://kode.ecocee.in/decisions/${adr.slug}`;
  return {
    title: `${adr.title} — Decisions`,
    description: `Kode Architecture Decision Record: ${adr.title} (${adr.filename}).`,
    alternates: { canonical },
    openGraph: {
      title: `${adr.title} — Kode Decisions`,
      description: `Kode Architecture Decision Record: ${adr.title}.`,
      url: canonical,
      type: "article",
      images: [{ url: "/kode/logo.png", alt: adr.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${adr.title} — Kode Decisions`,
      description: `Kode Architecture Decision Record: ${adr.title}.`,
      images: ["/kode/logo.png"],
    },
  };
}

export default async function KodeDecisionDetailPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const adr = getKodeAdrBySlug(slug);
  if (!adr) notFound();

  const version = getKodeVersion();
  const adrs = getKodeAdrs();
  const idx = adrs.findIndex((a) => a.slug === adr.slug);
  const prev = idx > 0 ? adrs[idx - 1] : null;
  const next = idx >= 0 && idx < adrs.length - 1 ? adrs[idx + 1] : null;
  const canonical = `https://kode.ecocee.in/decisions/${adr.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: adr.title,
      url: canonical,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
      publisher: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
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
        { "@type": "ListItem", position: 3, name: adr.title, item: canonical },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <KodeHeader version={version} active="decisions" />

      <main className="mx-auto max-w-[820px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#52525B]">
          <ol className="flex flex-wrap items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/kode/decisions" className="hover:text-[#09090B]">
                Decisions
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">{adr.title}</li>
          </ol>
        </nav>

        <div className="mb-2 flex items-center justify-between gap-4">
          <span className="font-mono text-xs text-[#52525B]">{adr.filename}</span>
          <a
            href={`https://github.com/ecocee/Kode/blob/main/docs/adr/${adr.filename}`}
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs text-[#1D4ED8] hover:underline"
          >
            View source on GitHub
          </a>
        </div>

        <h1 className="text-3xl font-semibold tracking-tight text-[#09090B]">{adr.title}</h1>

        <div className="mt-6">
          <MarkdownView
            content={adr.content}
            skipFirstH1
            githubBaseUrl="https://github.com/ecocee/Kode/blob/main/docs/adr"
          />
        </div>

        <nav
          aria-label="Adjacent ADRs"
          className="mt-12 flex items-center justify-between border-t border-[#E4E4E7] pt-6 text-sm"
        >
          {prev ? (
            <Link href={`/kode/decisions/${prev.slug}`} className="text-[#1D4ED8] hover:underline">
              ← {prev.title}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link href={`/kode/decisions/${next.slug}`} className="text-[#1D4ED8] hover:underline">
              {next.title} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
