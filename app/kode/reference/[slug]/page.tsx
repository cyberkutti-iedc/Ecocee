import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KodeHeader, KodeFooter } from "../../../_components/KodeChrome";
import { MarkdownView } from "../../../_components/MarkdownView";
import {
  getKodeSpecChapter,
  getKodeSpecChapters,
  getKodeVersion,
} from "../../../../lib/kode-repo";

export async function generateStaticParams() {
  return getKodeSpecChapters().map((ch) => ({ slug: ch.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const chapter = getKodeSpecChapter(slug);
  if (!chapter) return { title: "Specification Not Found" };

  const canonical = `https://kode.ecocee.in/reference/${chapter.slug}`;
  return {
    title: `${chapter.title} — Language Reference`,
    description: `Kode language specification chapter: ${chapter.title} (${chapter.filename}).`,
    alternates: { canonical },
    openGraph: {
      title: `${chapter.title} — Kode Reference`,
      description: `Kode language specification chapter: ${chapter.title}.`,
      url: canonical,
      type: "article",
      images: [{ url: "/kode/logo.png", alt: chapter.title }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${chapter.title} — Kode Reference`,
      description: `Kode language specification chapter: ${chapter.title}.`,
      images: ["/kode/logo.png"],
    },
  };
}

export default async function KodeReferenceChapterPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const chapter = getKodeSpecChapter(slug);
  if (!chapter) notFound();

  const version = getKodeVersion();
  const chapters = getKodeSpecChapters();
  const idx = chapters.findIndex((c) => c.slug === chapter.slug);
  const prev = idx > 0 ? chapters[idx - 1] : null;
  const next = idx >= 0 && idx < chapters.length - 1 ? chapters[idx + 1] : null;
  const canonical = `https://kode.ecocee.in/reference/${chapter.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: chapter.title,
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
          name: "Reference",
          item: "https://kode.ecocee.in/reference",
        },
        { "@type": "ListItem", position: 3, name: chapter.title, item: canonical },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <KodeHeader version={version} active="reference" />

      <div className="mx-auto grid max-w-[1200px] gap-10 px-4 py-10 sm:px-6 lg:grid-cols-[240px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24">
            <p className="mb-3 text-xs font-semibold uppercase tracking-wider text-[#52525B]">
              Spec chapters
            </p>
            <nav aria-label="Specification chapters" className="space-y-1">
              {chapters.map((ch) => {
                const active = ch.slug === chapter.slug;
                return (
                  <Link
                    key={ch.slug}
                    href={`/kode/reference/${ch.slug}`}
                    className={`block rounded-[4px] px-2.5 py-1.5 text-sm ${
                      active
                        ? "bg-[#EFF6FF] font-medium text-[#1D4ED8]"
                        : "text-[#52525B] hover:bg-[#FAFAFA] hover:text-[#09090B]"
                    }`}
                  >
                    {ch.title}
                  </Link>
                );
              })}
            </nav>
          </div>
        </aside>

        <main className="min-w-0 max-w-[740px]">
          <nav aria-label="Breadcrumb" className="mb-5 text-xs text-[#52525B]">
            <ol className="flex flex-wrap items-center gap-2">
              <li>
                <Link href="/kode" className="hover:text-[#09090B]">
                  Kode
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li>
                <Link href="/kode/reference" className="hover:text-[#09090B]">
                  Reference
                </Link>
              </li>
              <li aria-hidden="true">/</li>
              <li className="font-medium text-[#09090B]">{chapter.title}</li>
            </ol>
          </nav>

          <div className="mb-2 flex items-center justify-between gap-4">
            <span className="font-mono text-xs text-[#52525B]">{chapter.filename}</span>
            <a
              href={`https://github.com/ecocee/Kode/blob/main/docs/reference/spec/${chapter.filename}`}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-[#1D4ED8] hover:underline"
            >
              View source on GitHub
            </a>
          </div>

          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B]">
            {chapter.title}
          </h1>

          <div className="mt-6">
            <MarkdownView
              content={chapter.content}
              skipFirstH1
              githubBaseUrl="https://github.com/ecocee/Kode/blob/main/docs/reference/spec"
            />
          </div>

          <nav
            aria-label="Chapter pagination"
            className="mt-12 flex items-center justify-between border-t border-[#E4E4E7] pt-6 text-sm"
          >
            {prev ? (
              <Link
                href={`/kode/reference/${prev.slug}`}
                className="text-[#1D4ED8] hover:underline"
              >
                ← {prev.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link
                href={`/kode/reference/${next.slug}`}
                className="text-[#1D4ED8] hover:underline"
              >
                {next.title} →
              </Link>
            ) : (
              <span />
            )}
          </nav>
        </main>
      </div>

      <KodeFooter version={version} />
    </div>
  );
}
