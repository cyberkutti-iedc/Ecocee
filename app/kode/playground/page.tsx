import type { Metadata } from "next";
import "../kode.css";
import { PlaygroundClient } from "../../_components/PlaygroundClient";
import { ChristmasFooterBanner } from "@/components/christmas/ChristmasAccents";

const URL = "https://kode.ecocee.in/playground";
const TITLE = "Kode Playground — Compile & Run Kode Online | Ecocee";
const DESC =
  "Write, type-check, compile, and run Kode programs directly in your browser against the sandboxed Rust/LLVM backend.";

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
        url: "https://ecocee.in/kode/opengraph-image.png",
        width: 1200,
        height: 630,
        alt: "Kode Playground",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://ecocee.in/kode/twitter-image.png"],
  },
  robots: { index: true, follow: true },
};

export default function KodePlaygroundPage() {
  return (
    <div className="kode">
      <PlaygroundClient />
      <ChristmasFooterBanner variant="kode" />
    </div>
  );
}

