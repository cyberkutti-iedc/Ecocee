import type { Metadata } from "next";
import { loadKodeExamples } from "@/lib/kode-examples";
import { ExamplesClient } from "../../_components/ExamplesClient";

const URL = "https://kode.ecocee.in/examples";
const TITLE = "Kode Examples — Official Programs & CLI Apps (v0.3.13) | Ecocee";
const DESC =
  "Browse all 14 official Kode programs: hello world, language tour, CSV reporting, concurrent channel pipelines, task store CLI, double-entry ledger, JSON HTTP API, and PostgreSQL client.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Kode by Ecocee",
    title: TITLE,
    description: DESC,
    images: [
      {
        url: "https://ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Kode programming language examples",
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

export default function KodeExamplesPage() {
  const examples = loadKodeExamples();
  return <ExamplesClient examples={examples} />;
}

