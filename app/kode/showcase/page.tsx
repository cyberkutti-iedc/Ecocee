import type { Metadata } from "next";
import "../kode.css";
import { ShowcaseClient } from "../../_components/ShowcaseClient";
import { fetchApprovedShowcaseProjects } from "@/lib/kode-showcase";

const URL = "https://kode.ecocee.in/showcase";
const TITLE = "Built with Kode — Community Showcase";
const DESC =
  "Made by developers, shared with everyone. Explore applications, developer tools, libraries, CLI utilities, and experiments built with the Kode programming language.";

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
    images: [
      {
        url: "/kode/logo.png",
        alt: "Built with Kode — Community Showcase",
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
    </div>
  );
}

