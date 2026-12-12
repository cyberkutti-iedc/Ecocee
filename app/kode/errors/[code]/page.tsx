import React from "react";
import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { KodeHeader, KodeFooter } from "../../../_components/KodeChrome";
import { CodeBlock } from "../../_components/KodeHighlight";
import {
  getKodeErrorByCode,
  getKodeErrors,
  getKodeVersion,
} from "../../../../lib/kode-repo";

export async function generateStaticParams() {
  return getKodeErrors().map((err) => ({ code: err.code }));
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ code: string }>;
}): Promise<Metadata> {
  const { code } = await params;
  const entry = getKodeErrorByCode(code);
  if (!entry) return { title: "Error Code Not Found" };

  const canonical = `https://kode.ecocee.in/errors/${entry.code}`;
  return {
    title: `${entry.code}: ${entry.meaning}`,
    description: `Kode compiler diagnostic ${entry.code} (${entry.category}): ${entry.meaning}. Inspect locally with kode explain ${entry.code}.`,
    alternates: { canonical },
    openGraph: {
      title: `${entry.code} — Kode Error Reference`,
      description: `${entry.category}: ${entry.meaning}`,
      url: canonical,
      type: "article",
      images: [{ url: "/kode/logo.png", alt: entry.code }],
    },
    twitter: {
      card: "summary_large_image",
      title: `${entry.code} — Kode Error Reference`,
      description: `${entry.category}: ${entry.meaning}`,
      images: ["/kode/logo.png"],
    },
  };
}

export default async function KodeErrorDetailPage({
  params,
}: {
  params: Promise<{ code: string }>;
}) {
  const { code } = await params;
  const entry = getKodeErrorByCode(code);
  if (!entry) notFound();

  const version = getKodeVersion();
  const allErrors = getKodeErrors();
  const idx = allErrors.findIndex((e) => e.code === entry.code);
  const prev = idx > 0 ? allErrors[idx - 1] : null;
  const next = idx >= 0 && idx < allErrors.length - 1 ? allErrors[idx + 1] : null;
  const related = allErrors
    .filter((e) => e.category === entry.category && e.code !== entry.code)
    .slice(0, 6);

  const canonical = `https://kode.ecocee.in/errors/${entry.code}`;

  const jsonLd = [
    {
      "@context": "https://schema.org",
      "@type": "TechArticle",
      headline: `${entry.code}: ${entry.meaning}`,
      description: `${entry.category} diagnostic in the Kode v${version} compiler.`,
      url: canonical,
      author: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
      publisher: { "@type": "Organization", name: "Ecocee", url: "https://ecocee.in/" },
    },
    {
      "@context": "https://schema.org",
      "@type": "BreadcrumbList",
      itemListElement: [
        { "@type": "ListItem", position: 1, name: "Kode", item: "https://kode.ecocee.in/" },
        { "@type": "ListItem", position: 2, name: "Errors", item: "https://kode.ecocee.in/errors" },
        { "@type": "ListItem", position: 3, name: entry.code, item: canonical },
      ],
    },
  ];

  return (
    <div className="min-h-screen bg-white text-[#09090B]">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />
      <KodeHeader version={version} active="errors" />

      <main className="mx-auto max-w-[900px] px-4 py-12 sm:px-6">
        <nav aria-label="Breadcrumb" className="mb-6 text-xs text-[#52525B]">
          <ol className="flex items-center gap-2">
            <li>
              <Link href="/kode" className="hover:text-[#09090B]">
                Kode
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li>
              <Link href="/kode/errors" className="hover:text-[#09090B]">
                Errors
              </Link>
            </li>
            <li aria-hidden="true">/</li>
            <li className="font-mono font-medium text-[#09090B]">{entry.code}</li>
          </ol>
        </nav>

        <div className="inline-block rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 text-xs font-medium text-[#52525B]">
          {entry.category}
        </div>
        <h1 className="mt-3 font-mono text-3xl font-semibold tracking-tight text-[#09090B] sm:text-4xl">
          {entry.code}
        </h1>
        <p className="mt-3 text-lg leading-7 text-[#27272A]">{entry.meaning}</p>

        <section className="mt-8 rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA] p-5">
          <h2 className="text-sm font-semibold text-[#09090B]">Inspect locally with the CLI</h2>
          <p className="mt-1.5 text-sm leading-6 text-[#52525B]">
            Detailed diagnostic explanations and remediation hints are built into the{" "}
            <code className="font-mono text-xs text-[#09090B]">kode</code> binary (v{version}). Run:
          </p>
          <CodeBlock language="bash" filename="terminal" code={`kode explain ${entry.code}`} />
          <p className="text-xs text-[#52525B]">
            Source:{" "}
            <a
              href="https://github.com/ecocee/Kode/blob/main/docs/reference/errors/index.md"
              target="_blank"
              rel="noopener noreferrer"
              className="text-[#1D4ED8] underline decoration-[#BFDBFE] underline-offset-4 hover:decoration-[#1D4ED8]"
            >
              docs/reference/errors/index.md
            </a>
          </p>
        </section>

        {related.length > 0 && (
          <section className="mt-10">
            <h2 className="text-base font-semibold text-[#09090B]">
              More in {entry.category}
            </h2>
            <ul className="mt-3 divide-y divide-[#E4E4E7] rounded-[6px] border border-[#E4E4E7] bg-white">
              {related.map((item) => (
                <li key={item.code}>
                  <Link
                    href={`/kode/errors/${item.code}`}
                    className="flex flex-col gap-1 px-4 py-3 text-sm hover:bg-[#FAFAFA] sm:flex-row sm:items-center sm:gap-4"
                  >
                    <span className="font-mono font-medium text-[#1D4ED8]">{item.code}</span>
                    <span className="text-[#27272A]">{item.meaning}</span>
                  </Link>
                </li>
              ))}
            </ul>
          </section>
        )}

        <nav
          aria-label="Adjacent error codes"
          className="mt-10 flex items-center justify-between border-t border-[#E4E4E7] pt-6 text-sm"
        >
          {prev ? (
            <Link
              href={`/kode/errors/${prev.code}`}
              className="font-mono text-[#1D4ED8] hover:underline"
            >
              ← {prev.code}
            </Link>
          ) : (
            <span />
          )}
          {next ? (
            <Link
              href={`/kode/errors/${next.code}`}
              className="font-mono text-[#1D4ED8] hover:underline"
            >
              {next.code} →
            </Link>
          ) : (
            <span />
          )}
        </nav>
      </main>

      <KodeFooter version={version} />
    </div>
  );
}
