import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { getKodeErrors } from "@/lib/kode-repo";
import { ALL_DOC_TOPICS, getTopicBySlug } from "../../docs-data";
import { DocsShell } from "../../_components/DocsShell";
import { DocArticle } from "../../_components/DocArticle";

export function generateStaticParams() {
  return ALL_DOC_TOPICS.map((topic) => ({ slug: topic.slug }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) {
    return { title: "Not Found | Kode" };
  }

  const title = `${topic.title} — Kode Documentation (v0.3.12)`;
  const url = `https://kode.ecocee.in/guide/${topic.slug}`;

  return {
    title: { absolute: title },
    description: topic.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Kode",
      title,
      description: topic.description,
      images: [{ url: "https://kode.ecocee.in/og-banner.webp", width: 1200, height: 630, alt: topic.title }],
    },
    twitter: {
      card: "summary_large_image",
      title,
      description: topic.description,
      images: ["https://kode.ecocee.in/og-banner.webp"],
    },
    robots: { index: true, follow: true },
  };
}

export default async function KodeGuideTopicPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const topic = getTopicBySlug(slug);
  if (!topic) {
    notFound();
  }

  const tocItems = topic.sections.map((s) => ({ id: s.id, title: s.title }));
  const errorCodes = getKodeErrors();
  const url = `https://kode.ecocee.in/guide/${topic.slug}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: topic.title,
      description: topic.description,
      url,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
        { "@type": "ListItem", position: 2, name: "Guide", item: "https://kode.ecocee.in/guide" },
        { "@type": "ListItem", position: 3, name: topic.title, item: url },
      ],
    },
  ];

  return (
    <DocsShell
      activeTopic={topic}
      activeNav="docs"
      tocItems={tocItems}
      errorCodes={errorCodes}
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DocArticle topic={topic} />
    </DocsShell>
  );
}

