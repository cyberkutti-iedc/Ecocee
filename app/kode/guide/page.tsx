import type { Metadata } from "next";
import { getKodeErrors } from "@/lib/kode-repo";
import { ALL_DOC_TOPICS } from "../docs-data";
import { DocsShell } from "../_components/DocsShell";
import { DocArticle } from "../_components/DocArticle";

const URL = "https://kode.ecocee.in/guide";
const TITLE = "Kode Documentation & Language Guide (v0.3.12) | Kode";
const DESC =
  "Official documentation for the Kode programming language by Ecocee: installation, syntax, types, functions, classes, enums, optionals, errors, tasks, memory model, and CLI reference.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    siteName: "Kode",
    title: TITLE,
    description: DESC,
    images: [
      {
        url: "https://kode.ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Kode Programming Language Documentation",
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

export default function KodeGuidePage() {
  const topic = ALL_DOC_TOPICS[0];
  const tocItems = topic.sections.map((s) => ({ id: s.id, title: s.title }));
  const errorCodes = getKodeErrors();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: topic.title,
      description: topic.description,
      url: URL,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
        { "@type": "ListItem", position: 2, name: "Guide", item: URL },
      ],
    },
  ];

  return (
    <DocsShell
      activeTopic={topic}
      activeNav="docs"
      tocItems={tocItems}
      errorCodes={errorCodes}
      editPath="docs/guides/getting-started.md"
    >
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <DocArticle topic={topic} />
    </DocsShell>
  );
}
