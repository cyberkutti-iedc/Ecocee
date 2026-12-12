import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { KodeHeader, KodeFooter } from "../../_components/KodeChrome";
import { CodeBlock } from "../_components/KodeHighlight";
import { ErrorsFilterClient } from "./ErrorsFilterClient";
import { getKodeErrors, getKodeStatus, getKodeVersion } from "../../../lib/kode-repo";

export const metadata: Metadata = {
  title: "Error Code Index",
  description:
    "Reference index of stable Kode compiler diagnostic codes (E0001–E0607) with categories, meanings, and CLI lookup via kode explain.",
  alternates: {
    canonical: "https://kode.ecocee.in/errors",
  },
  openGraph: {
    title: "Error Code Index — Kode",
    description:
      "Reference index of stable Kode compiler diagnostic codes with categories and CLI lookup via kode explain.",
    url: "https://kode.ecocee.in/errors",
    type: "website",
    images: [{ url: "/kode/logo.png", alt: "Kode Error Index" }],
  },
  twitter: {
    card: "summary_large_image",
    title: "Error Code Index — Kode",
    description:
      "Reference index of stable Kode compiler diagnostic codes with categories and CLI lookup via kode explain.",
    images: ["/kode/logo.png"],
  },
};

export default function KodeErrorsPage() {
  const version = getKodeVersion();
  const status = getKodeStatus();
  const errors = getKodeErrors();
  const categories = Array.from(new Set(errors.map((e) => e.category)));

  const breadcrumbJsonLd = {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
      { "@type": "ListItem", position: 2, name: "Errors", item: "https://kode.ecocee.in/errors" },
    ],
  };

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(breadcrumbJsonLd) }}
      />
      <KodeHeader version={version} active="errors" />

      <main className="mx-auto max-w-[1200px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-medium text-[#09090B]">Errors</li>
          </ol>
        </nav>

        <div className="max-w-3xl">
          <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
            Compiler error index
          </h1>
          <p className="mt-3 text-base leading-7 text-[#52525B]">
            Every diagnostic emitted by the Kode compiler carries a stable code from{" "}
            <code className="font-mono text-sm text-[#09090B]">docs/reference/errors/index.md</code>{" "}
            (v{version}, {status.facts.error_codes ?? `${errors.length} codes`} documented in{" "}
            <code className="font-mono text-sm text-[#09090B]">status.json</code>, {errors.length}{" "}
            rows parsed here). Inspect any code locally with{" "}
            <code className="font-mono text-sm text-[#09090B]">kode explain</code>.
          </p>
        </div>

        <div className="mt-6 max-w-xl">
          <CodeBlock
            language="bash"
            filename="terminal"
            code={`kode explain E0220\nkode check app.kode --format=json`}
          />
        </div>

        <div className="mt-8">
          <ErrorsFilterClient errors={errors} categories={categories} />
        </div>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
