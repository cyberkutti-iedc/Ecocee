import type { Metadata } from "next";
import { loadKodeExamples } from "@/lib/kode-examples";
import { ExamplesClient } from "../../_components/ExamplesClient";

const URL = "https://kode.ecocee.in/examples";
const TITLE = "Official Kode Examples — Programs & CLI Apps";
const DESC =
  "Browse official Kode programs: hello world, language tour, CSV reporting, concurrent channel pipelines, task store CLI, double-entry ledger, and JSON HTTP API.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Kode",
    title: TITLE,
    description: DESC,
    images: [{ url: "/kode/logo.png", alt: "Official Kode Examples" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["/kode/logo.png"],
  },
  robots: { index: true, follow: true },
};

export default function KodeExamplesPage() {
  const examples = loadKodeExamples();
  return <ExamplesClient examples={examples} />;
}
