import type { Metadata } from "next";
import Link from "next/link";
import Seo from "@/components/seo/Seo";
import { breadcrumbSchema, serviceCatalogSchema, webPageSchema } from "@/lib/seo/schemas";
import { FooterSection } from "@/components/layout/sections/footer";
import { solutionsData } from "@/content/solutions";
import { GOOGLE_FORM_URL } from "@/lib/config";

const PAGE_URL = "https://ecocee.in/solutions";
const PAGE_TITLE = "Custom AI, Private Infrastructure & IoT Solutions | Ecocee";
const PAGE_DESC =
  "Explore Ecocee's engineering solutions: custom AI agents, private on-premise AI infrastructure, IoT telemetry, embedded firmware, and edge computing. Built in Kerala for teams across India and globally.";

export const metadata: Metadata = {
  title: PAGE_TITLE,
  description: PAGE_DESC,
  keywords: [
    "AI solutions company Kerala",
    "IoT solutions Ernakulam",
    "Embedded systems Thrissur",
    "Edge AI",
    "Private AI infrastructure",
    "Custom AI agents India",
  ],
  alternates: { canonical: PAGE_URL },
  openGraph: {
    title: PAGE_TITLE,
    description: PAGE_DESC,
    url: PAGE_URL,
    siteName: "Ecocee",
    type: "website",
    images: [
      {
        url: "https://ecocee.in/og-banner.webp",
        width: 1200,
        height: 630,
        alt: "Ecocee Engineering Solutions",
      },
    ],
  },
  twitter: {
    card: "summary_large_image",
    title: PAGE_TITLE,
    description: PAGE_DESC,
    images: ["https://ecocee.in/og-banner.webp"],
  },
};

interface SolutionEntry {
  number: string;
  slug: string;
  category: string;
  title: string;
  deliverables: string[];
  stack: string;
}

const SOLUTION_ENTRIES: Omit<SolutionEntry, "number">[] = [
  {
    slug: "ai-automation-business",
    category: "Intelligence & Agents",
    title: "AI Automation & Custom Agents",
    deliverables: [
      "WhatsApp, email, and web chat agents connected to live business data",
      "Automated lead qualification, support triage, and CRM/ERP synchronization",
      "Human-in-the-loop approval flows with deterministic audit trails",
    ],
    stack: "LLMs, RAG, Tool Calling, PostgreSQL",
  },
  {
    slug: "private-ai-infrastructure",
    category: "Sovereign Infrastructure",
    title: "Private AI Infrastructure",
    deliverables: [
      "On-premise or dedicated-VPC LLM hosting with zero third-party data retention",
      "Private vector indexing and role-based document access control",
      "Predictable latency and fixed infrastructure cost without per-token lock-in",
    ],
    stack: "Local Models, Vector Search, Docker, Kubernetes",
  },
  {
    slug: "iot-companies-kerala",
    category: "Connected Hardware",
    title: "IoT & Telemetry Systems",
    deliverables: [
      "End-to-end sensor networks from field hardware to cloud or on-prem dashboards",
      "Reliable MQTT/HTTP ingestion pipelines, alerting, and device fleet management",
      "Built for manufacturing, warehousing, utilities, and commercial operations",
    ],
    stack: "MQTT, Time-Series DB, Cloud and Edge Gateways",
  },
  {
    slug: "embedded-systems-kerala",
    category: "Hardware & Firmware",
    title: "Embedded Systems & Custom Firmware",
    deliverables: [
      "Production firmware on ESP32 and STM32 microcontrollers",
      "Real-time task scheduling, low-power sleep profiles, and industrial bus protocols",
      "Secure over-the-air (OTA) firmware updates and hardware bring-up support",
    ],
    stack: "ESP32, STM32, FreeRTOS, C / C++",
  },
  {
    slug: "edge-computing-solutions",
    category: "Edge Intelligence",
    title: "Edge Computing & Vision",
    deliverables: [
      "On-device computer vision and anomaly detection without cloud roundtrips",
      "Resilient offline-first operation for intermittent network environments",
      "Bandwidth reduction by filtering and processing telemetry locally",
    ],
    stack: "Computer Vision, Edge Inference, ONNX, Embedded Linux",
  },
];

const ENGAGEMENT_STEPS = [
  {
    title: "Architecture & Scoping",
    detail:
      "We audit your workflow, hardware constraints, and data security requirements before writing production code.",
  },
  {
    title: "Iterative Engineering",
    detail:
      "Weekly working milestones across firmware, backend APIs, and AI pipelines tested against production operating conditions.",
  },
  {
    title: "Deployment & Ownership",
    detail:
      "Clean handoff with documentation, source access, and deployment on your cloud, VPC, or on-premise hardware.",
  },
];

export default function SolutionsIndexPage() {
  const structuredData = [
    webPageSchema(PAGE_TITLE, PAGE_DESC, PAGE_URL),
    serviceCatalogSchema,
    breadcrumbSchema([
      { name: "Home", url: "https://ecocee.in" },
      { name: "Solutions", url: PAGE_URL },
    ]),
  ];

  return (
    <>
      <Seo
        title={PAGE_TITLE}
        description={PAGE_DESC}
        canonical={PAGE_URL}
        structuredData={structuredData}
      />

      <main className="min-h-screen bg-white text-[#171717]">
        {/* Editorial Header */}
        <section className="mx-auto max-w-[1440px] px-6 pb-16 pt-32 sm:px-10 sm:pt-36 lg:px-12 lg:pb-24 lg:pt-40">
          <div className="grid grid-cols-1 items-end gap-10 lg:grid-cols-12">
            <div className="lg:col-span-7">
              <h1
                className="text-[clamp(2.8rem,6vw,5.5rem)] font-medium leading-[0.95] tracking-[-0.055em]"
                style={{ fontFamily: "var(--font-display)" }}
              >
                Engineering systems built for production.
              </h1>
            </div>

            <div className="lg:col-span-5 lg:justify-self-end">
              <p className="max-w-md text-base leading-[1.85] text-[#3F3F46]">
                From private AI deployments and workflow agents to embedded firmware and connected
                edge hardware, engineered in Kerala for teams across India and globally.
              </p>

              <div className="mt-7 flex flex-wrap items-center gap-6">
                <a
                  href={GOOGLE_FORM_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center border-b border-black pb-2 text-sm font-medium text-black transition-colors hover:border-black/40 hover:text-black/60"
                >
                  Start a Project
                </a>

                <Link
                  href="/technology"
                  className="text-sm font-medium text-[#52525B] transition-colors hover:text-black"
                >
                  Technology Stack
                </Link>
              </div>
            </div>
          </div>
        </section>

        {/* Solutions Directory */}
        <section aria-label="Engineering solutions" className="border-t border-black/10 bg-white">
          <div className="mx-auto max-w-[1440px] px-6 py-16 sm:px-10 lg:px-12 lg:py-24">
            <div className="divide-y divide-black/10 border-b border-black/10">
              {SOLUTION_ENTRIES.map((entry) => {
                const source = solutionsData[entry.slug];
                const summary = source?.description ?? "";

                return (
                  <article
                    key={entry.slug}
                    className="grid grid-cols-1 gap-8 py-12 lg:grid-cols-12 lg:gap-10 lg:py-16"
                  >
                    <div className="lg:col-span-4">
                      <span className="font-mono text-xs uppercase tracking-wider text-[#52525B]">
                        {entry.category}
                      </span>

                      <h2 className="mt-3 text-2xl font-medium tracking-tight text-[#09090B] sm:text-3xl">
                        <Link
                          href={`/solutions/${entry.slug}`}
                          className="transition-colors hover:text-[#52525B]"
                        >
                          {entry.title}
                        </Link>
                      </h2>

                      <p className="mt-4 font-mono text-xs text-[#52525B]">{entry.stack}</p>
                    </div>

                    <div className="lg:col-span-5">
                      <p className="text-[15.5px] leading-7 text-[#3F3F46]">{summary}</p>
                      <ul className="mt-5 space-y-2.5 text-sm leading-6 text-[#3F3F46]">
                        {entry.deliverables.map((item) => (
                          <li key={item} className="flex items-start gap-3">
                            <span
                              aria-hidden="true"
                              className="mt-2.5 h-1 w-1 shrink-0 rounded-full bg-black/60"
                            />
                            <span>{item}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    <div className="flex items-start lg:col-span-3 lg:justify-end">
                      <Link
                        href={`/solutions/${entry.slug}`}
                        className="inline-flex items-center border border-black/20 px-5 py-3 text-sm font-medium text-[#09090B] transition-colors hover:border-black hover:bg-[#F4F4F5]"
                      >
                        View specification
                      </Link>
                    </div>
                  </article>
                );
              })}
            </div>
          </div>
        </section>

        {/* How We Deliver */}
        <section className="border-t border-black/10 bg-[#F4F4F5]">
          <div className="mx-auto max-w-[1440px] px-6 py-20 sm:px-10 lg:px-12 lg:py-24">
            <div className="mb-12 flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <h2
                className="text-3xl font-medium tracking-tight text-[#09090B] sm:text-4xl"
                style={{ fontFamily: "var(--font-display)" }}
              >
                From scoping to production handoff.
              </h2>
              <a
                href="mailto:info@ecocee.in"
                className="text-sm font-medium text-[#09090B] underline underline-offset-4 hover:text-[#52525B]"
              >
                info@ecocee.in
              </a>
            </div>

            <div className="grid grid-cols-1 gap-8 border-t border-black/10 pt-10 md:grid-cols-3">
              {ENGAGEMENT_STEPS.map((item) => (
                <div key={item.title}>
                  <h3 className="text-lg font-medium text-[#09090B]">{item.title}</h3>
                  <p className="mt-2.5 text-sm leading-7 text-[#3F3F46]">{item.detail}</p>
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>

      <FooterSection />
    </>
  );
}
