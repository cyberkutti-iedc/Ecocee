import type { Metadata } from "next";
import "../kode.css";
import { ShowcaseClient } from "../../_components/ShowcaseClient";
import { ChristmasFooterBanner } from "@/components/christmas/ChristmasAccents";
import { fetchApprovedShowcaseProjects } from "@/lib/kode-showcase";

const URL = "https://kode.ecocee.in/showcase";
const TITLE = "Built with Kode — Community Showcase | Ecocee";
const DESC =
  "Made by developers, shared with everyone. Explore applications, developer tools, libraries, CLI utilities, and experiments built with the Kode programming language.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  keywords: [
    "Built with Kode",
    "Kode showcase",
    "Kode projects",
    "Kode programming language",
    "Ecocee",
    "ecocee/kode-showcase",
  ],
  alternates: { canonical: URL },
  openGraph: {
    type: "website",
    url: URL,
    siteName: "Kode by Ecocee",
    title: TITLE,
    description: DESC,
    images: [{ url: "https://ecocee.in/kode/opengraph-image.png", width: 1200, height: 630, alt: "Built with Kode — Community Showcase" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://ecocee.in/kode/twitter-image.png"],
  },
  robots: { index: true, follow: true },
};

export default async function KodeShowcasePage() {
  const projects = await fetchApprovedShowcaseProjects();

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "CollectionPage",
      name: "Built with Kode",
      description: DESC,
      url: URL,
      publisher: {
        "@type": "Organization",
        name: "Ecocee",
        url: "https://ecocee.in",
      },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in" },
        { "@type": "ListItem", position: 2, name: "Showcase", item: URL },
      ],
    },
  ];

  return (
    <div className="kode">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <ShowcaseClient projects={projects} />
      <ChristmasFooterBanner variant="kode" />
    </div>
  );
}

