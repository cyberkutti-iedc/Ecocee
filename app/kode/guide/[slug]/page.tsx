import type { Metadata } from "next";
import { notFound } from "next/navigation";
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
    return { title: "Not Found | Kode Docs" };
  }

  const title = `${topic.title} — Kode Documentation (v0.3.12) | Ecocee`;
  const url = `https://ecocee.in/kode/guide/${topic.slug}`;

  return {
    title: { absolute: title },
    description: topic.description,
    alternates: { canonical: url },
    openGraph: {
      type: "article",
      url,
      siteName: "Kode by Ecocee",
      title,
      description: topic.description,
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

  return (
    <DocsShell activeTopic={topic} activeNav="docs" tocItems={tocItems}>
      <DocArticle topic={topic} />
    </DocsShell>
  );
}

