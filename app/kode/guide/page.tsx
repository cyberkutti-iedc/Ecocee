import type { Metadata } from "next";
import { ALL_DOC_TOPICS } from "../docs-data";
import { DocsShell } from "../_components/DocsShell";
import { DocArticle } from "../_components/DocArticle";

const URL = "https://ecocee.in/kode/guide";
const TITLE = "Kode Documentation & Language Guide (v0.3.11) | Ecocee";
const DESC =
  "Official documentation for the Kode programming language by Ecocee: installation, syntax, types, functions, classes, structs, error handling, standard library, memory model, and CLI reference.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    siteName: "Kode by Ecocee",
    title: TITLE,
    description: DESC,
    images: [
      {
        url: "https://ecocee.in/og-banner.webp",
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
    images: ["https://ecocee.in/og-banner.webp"],
  },
  robots: { index: true, follow: true },
};

export default function KodeGuidePage() {
  const topic = ALL_DOC_TOPICS[0];
  const tocItems = topic.sections.map((s) => ({ id: s.id, title: s.title }));

  return (
    <DocsShell activeTopic={topic} activeNav="docs" tocItems={tocItems}>
      <DocArticle topic={topic} />
    </DocsShell>
  );
}
