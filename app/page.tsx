
import type { Metadata } from "next";

import  HeroSection  from "@/components/layout/sections/hero";
import { MeroFeatureSection } from "@/components/layout/sections/mero-feature";
import { DotpaperFeatureSection } from "@/components/layout/sections/dotpaper-feature";
import { CapabilitiesSection } from "@/components/layout/sections/capabilities";
import { WorkSection } from "@/components/layout/sections/work";
import { ProcessSection } from "@/components/layout/sections/process";
import { PositioningSection } from "@/components/layout/sections/positioning";
import { EngineeringSection } from "@/components/layout/sections/engineering";
import { StackSection } from "@/components/layout/sections/stack";
import { WhyNowSection } from "@/components/layout/sections/why-now";
import { LabsSection } from "@/components/layout/sections/labs";
import { AboutSection } from "@/components/layout/sections/about";
import { ClientsSection } from "@/components/layout/sections/clients";
import { CTASection } from "@/components/layout/sections/cta";
import { FooterSection } from "@/components/layout/sections/footer";

import {
  organizationSchema,
  localBusinessSchema,
  websiteSchema,
  serviceCatalogSchema,
} from "@/lib/seo/schemas";

export const metadata: Metadata = {
  title: "Ecocee — Technology That Moves Ideas Forward",
  description:
    "AI, software and product engineering for ideas built for production. Custom AI agents, private infrastructure, embedded systems. Built in Kerala.",
  keywords: [
    "AI engineering",
    "product engineering",
    "custom AI agents",
    "embedded systems",
    "software development",
    "Kerala",
  ],
  alternates: {
    canonical: "https://ecocee.in",
  },
  openGraph: {
    title: "Ecocee — Technology That Moves Ideas Forward",
    description:
      "AI, software and product engineering for ideas built for production.",
    url: "https://ecocee.in",
    siteName: "Ecocee",
    images: [
      {
        url: "https://ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Ecocee",
      },
    ],
    locale: "en_IN",
    type: "website",
  },
  twitter: {
    card: "summary_large_image",
    title: "Ecocee — Technology That Moves Ideas Forward",
    description:
      "AI, software and product engineering for ideas built for production.",
    images: ["https://ecocee.in/og-banner.webp"],
  },
  robots: {
    index: true,
    follow: true,
    googleBot: {
      index: true,
      follow: true,
      "max-snippet": -1,
      "max-image-preview": "large",
    },
  },
  other: {
    "geo.region": "IN-KL",
    "geo.placename": "Kodungallur, Thrissur, Kochi, Ernakulam, Kerala",
    "geo.position": "10.2326;76.1951",
    ICBM: "10.2326, 76.1951",
  },
};

export default function Home() {
  return (
    <>
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify([
            organizationSchema,
            localBusinessSchema,
            websiteSchema,
            serviceCatalogSchema,
          ]),
        }}
      />

      <main className="min-h-screen bg-white text-[#17251b]">
        <HeroSection />
        <CapabilitiesSection />
        <ClientsSection />
        <EngineeringSection />
        <ProcessSection />
        <PositioningSection />
        <WhyNowSection />
        <LabsSection />
        <StackSection />
        <AboutSection />
        <CTASection />
      </main>

      <FooterSection />
    </>
  );
}
