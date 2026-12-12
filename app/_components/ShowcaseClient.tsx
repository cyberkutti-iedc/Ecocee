"use client";

import React, { useMemo, useState } from "react";
import Image from "next/image";
import Link from "next/link";
import { Inter, JetBrains_Mono } from "next/font/google";
import { Check, Copy, ExternalLink, Menu, Search, X } from "lucide-react";
import {
  SHOWCASE_CATEGORIES,
  SHOWCASE_REPO_URL,
  type ShowcaseCategory,
  type ShowcaseProject,
  filterShowcaseProjects,
} from "@/lib/kode-showcase";
import { trackGithubClick, trackInstallCopy } from "@/lib/analytics";
import { KodeFooter } from "./KodeChrome";

const sans = Inter({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH_KODE = "https://github.com/ecocee/Kode";
const BADGE_MARKDOWN =
  "[![Built with Kode](https://kode.ecocee.in/kode/built-with-kode.svg)](https://kode.ecocee.in/showcase)";

const JSON_TEMPLATE = `{
  "id": "my-kode-tool",
  "name": "My Kode Tool",
  "description": "Fast CLI utility compiled to a single native binary with Kode.",
  "category": "cli-utilities",
  "repoUrl": "https://github.com/username/my-kode-tool",
  "screenshotUrl": "/images/my-kode-tool.png",
  "screenshotAlt": "Terminal screenshot of My Kode Tool",
  "contributor": {
    "name": "Your Name",
    "githubUsername": "username",
    "githubUrl": "https://github.com/username"
  },
  "kodeVersion": "0.3.12",
  "tags": ["cli", "native"],
  "approved": false,
  "submittedAt": "2026-12-09"
}`;

export function ShowcaseClient({ projects }: { projects: ShowcaseProject[] }) {
  const [menuOpen, setMenuOpen] = useState(false);
  const [category, setCategory] = useState<ShowcaseCategory>("all");
  const [query, setQuery] = useState("");
  const [copiedBadge, setCopiedBadge] = useState(false);
  const [copiedTemplate, setCopiedTemplate] = useState(false);

  const filtered = useMemo(
    () => filterShowcaseProjects(projects, category, query),
    [projects, category, query]
  );

  const categoryCounts = useMemo(() => {
    const counts: Record<ShowcaseCategory, number> = {
      all: projects.length,
      applications: 0,
      "developer-tools": 0,
      libraries: 0,
      "cli-utilities": 0,
      experiments: 0,
    };
    for (const p of projects) {
      counts[p.category] += 1;
    }
    return counts;
  }, [projects]);

  const handleCopyBadge = () => {
    navigator.clipboard.writeText(BADGE_MARKDOWN).then(() => {
      setCopiedBadge(true);
      setTimeout(() => setCopiedBadge(false), 1600);
    });
    trackInstallCopy();
  };

  const handleCopyTemplate = () => {
    navigator.clipboard.writeText(JSON_TEMPLATE).then(() => {
      setCopiedTemplate(true);
      setTimeout(() => setCopiedTemplate(false), 1600);
    });
  };

  return (
    <div
      className={`${sans.className} min-h-screen bg-[#FFFFFF] text-[#09090B] antialiased dark:bg-[#111214] dark:text-[#ECEEF2]`}
    >
      {/* Clean Neutral Header */}
      <header className="sticky top-0 z-40 h-16 border-b border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#262930] dark:bg-[#111214]">
        <div className="mx-auto flex h-full max-w-[1240px] items-center justify-between px-5 sm:px-8">
          <div className="flex items-center gap-8">
            <Link href="/kode" className="flex items-center gap-2.5">
              <Image
                src="/kode/logo.png"
                alt="Kode"
                width={36}
                height={36}
                className="h-9 w-9 rounded-[6px] object-contain"
                priority
                unoptimized
              />
              <span className="text-[17px] font-semibold tracking-tight">Kode</span>
            </Link>

            <nav aria-label="Primary" className="hidden items-center gap-6 text-sm md:flex">
              <Link
                href="/kode"
                className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
              >
                Overview
              </Link>
              <Link
                href="/kode/guide"
                className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
              >
                Docs
              </Link>
              <Link
                href="/kode/showcase"
                aria-current="page"
                className="font-medium text-[#09090B] dark:text-[#ECEEF2]"
              >
                Showcase
              </Link>
              <a
                href={GH_KODE}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className="text-[#52525B] transition-colors hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
              >
                GitHub
              </a>
            </nav>
          </div>

          <div className="flex items-center gap-3">
            <a
              href={SHOWCASE_REPO_URL}
              target="_blank"
              rel="noopener noreferrer"
              onClick={() => trackGithubClick("kode")}
              className="hidden rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-2 text-xs font-medium text-[#09090B] transition-colors hover:border-[#A1A1AA] sm:inline-flex dark:border-[#262930] dark:bg-[#16181C] dark:text-[#ECEEF2] dark:hover:border-[#3F4450]"
            >
              Submit a project
            </a>

            <button
              type="button"
              onClick={() => setMenuOpen((v) => !v)}
              aria-expanded={menuOpen}
              aria-label={menuOpen ? "Close menu" : "Open menu"}
              className="inline-flex h-9 w-9 items-center justify-center rounded-[4px] border border-[#E4E4E7] text-[#3F3F46] md:hidden dark:border-[#262930] dark:text-[#A1A7B3]"
            >
              {menuOpen ? <X className="h-4 w-4" /> : <Menu className="h-4 w-4" />}
            </button>
          </div>
        </div>

        {menuOpen && (
          <div className="border-b border-[#E4E4E7] bg-[#FFFFFF] px-5 py-4 md:hidden dark:border-[#262930] dark:bg-[#111214]">
            <nav aria-label="Mobile navigation" className="flex flex-col divide-y divide-[#E4E4E7] dark:divide-[#262930]">
              <Link href="/kode" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-medium">
                Overview
              </Link>
              <Link href="/kode/guide" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-medium">
                Docs
              </Link>
              <Link href="/kode/showcase" onClick={() => setMenuOpen(false)} className="py-3 text-sm font-medium">
                Showcase
              </Link>
              <a
                href={SHOWCASE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => {
                  trackGithubClick("kode");
                  setMenuOpen(false);
                }}
                className="py-3 text-sm font-medium"
              >
                Submit a project
              </a>
            </nav>
          </div>
        )}
      </header>

      <main>
        {/* Editorial Hero */}
        <section className="mx-auto max-w-[1240px] px-5 pb-12 pt-14 sm:px-8 sm:pt-20">
          <div className="flex flex-col justify-between gap-6 lg:flex-row lg:items-end">
            <div className="max-w-2xl">
              <h1 className="text-3xl font-semibold tracking-tight text-[#09090B] sm:text-5xl dark:text-[#ECEEF2]">
                Built with Kode
              </h1>
              <p className="mt-3 text-lg text-[#52525B] sm:text-xl dark:text-[#A1A7B3]">
                Made by developers, shared with everyone
              </p>
              <p className="mt-4 text-sm leading-relaxed text-[#52525B] sm:text-base dark:text-[#A1A7B3]">
                Applications, developer tools, libraries, CLI utilities, and experiments compiled
                with Kode. Approved projects are synced from{" "}
                <a
                  href={SHOWCASE_REPO_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  onClick={() => trackGithubClick("kode")}
                  className="font-medium text-[#09090B] underline underline-offset-4 hover:text-[#7B2FBE] dark:text-[#ECEEF2]"
                >
                  ecocee/kode-showcase
                </a>
                .
              </p>
            </div>

            <div className="flex items-center gap-4">
              <a
                href={SHOWCASE_REPO_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => trackGithubClick("kode")}
                className="inline-flex items-center rounded-[4px] bg-[#09090B] px-5 py-2.5 text-sm font-medium text-white transition-colors hover:bg-[#27272A] dark:bg-[#ECEEF2] dark:text-[#09090B] dark:hover:bg-white"
              >
                Submit via Pull Request
              </a>
              <a
                href="#submit-guide"
                className="text-sm font-medium text-[#52525B] underline underline-offset-4 hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
              >
                Submission format
              </a>
            </div>
          </div>
        </section>

        {/* Category Tabs + Search Bar */}
        <section aria-label="Community project directory" className="mx-auto max-w-[1240px] px-5 pb-20 sm:px-8">
          <div className="flex flex-col justify-between gap-4 border-b border-[#E4E4E7] lg:flex-row lg:items-center dark:border-[#262930]">
            <div
              role="tablist"
              aria-label="Filter showcase by category"
              className="flex gap-5 overflow-x-auto"
            >
              {SHOWCASE_CATEGORIES.map((cat) => {
                const active = category === cat.id;
                return (
                  <button
                    key={cat.id}
                    type="button"
                    role="tab"
                    aria-selected={active}
                    onClick={() => setCategory(cat.id)}
                    className={`shrink-0 border-b-2 pb-3.5 text-sm transition-colors ${
                      active
                        ? "border-[#7B2FBE] font-medium text-[#09090B] dark:border-[#C58BF2] dark:text-[#ECEEF2]"
                        : "border-transparent text-[#52525B] hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
                    }`}
                  >
                    <span>{cat.label}</span>
                    <span className={`${mono.className} ml-1.5 text-xs text-[#71717A] dark:text-[#717886]`}>
                      {categoryCounts[cat.id]}
                    </span>
                  </button>
                );
              })}
            </div>

            <div className="relative pb-3 lg:w-72">
              <Search
                aria-hidden="true"
                className="pointer-events-none absolute left-3 top-[11px] h-4 w-4 text-[#71717A]"
              />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search projects or authors..."
                aria-label="Search showcase projects"
                className="h-9 w-full rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] pl-9 pr-3 text-sm text-[#09090B] placeholder:text-[#71717A] focus:border-[#7B2FBE] focus:outline-none dark:border-[#262930] dark:bg-[#16181C] dark:text-[#ECEEF2] dark:placeholder:text-[#717886]"
              />
            </div>
          </div>

          {/* Grid or Empty State */}
          {filtered.length > 0 ? (
            <div className="mt-8 grid grid-cols-1 gap-6 md:grid-cols-2 lg:grid-cols-3">
              {filtered.map((project) => (
                <article
                  key={project.id}
                  className="flex flex-col justify-between overflow-hidden rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#262930] dark:bg-[#16181C]"
                >
                  <div>
                    {project.screenshotUrl ? (
                      <div className="aspect-[16/9] w-full overflow-hidden border-b border-[#E4E4E7] bg-[#FAFAFA] dark:border-[#262930] dark:bg-[#111214]">
                        <Image
                          src={project.screenshotUrl}
                          alt={project.screenshotAlt || `${project.name} screenshot`}
                          width={640}
                          height={360}
                          className="h-full w-full object-cover"
                          unoptimized
                        />
                      </div>
                    ) : (
                      <div className="flex aspect-[16/9] w-full items-center justify-center border-b border-[#E4E4E7] bg-[#FAFAFA] px-6 text-center dark:border-[#262930] dark:bg-[#111214]">
                        <span className={`${mono.className} text-sm text-[#52525B] dark:text-[#A1A7B3]`}>
                          {project.name}
                        </span>
                      </div>
                    )}

                    <div className="p-5">
                      <div className="flex items-center justify-between gap-2 text-xs text-[#71717A] dark:text-[#8B949E]">
                        <span>
                          {SHOWCASE_CATEGORIES.find((c) => c.id === project.category)?.label}
                        </span>
                        <span className={mono.className}>Kode v{project.kodeVersion}</span>
                      </div>

                      <h2 className="mt-2.5 text-lg font-semibold tracking-tight text-[#09090B] dark:text-[#ECEEF2]">
                        {project.name}
                      </h2>
                      <p className="mt-1.5 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A7B3]">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-[#E4E4E7] px-5 py-3.5 text-xs dark:border-[#262930]">
                    <a
                      href={project.contributor.githubUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-[#52525B] hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
                    >
                      @{project.contributor.githubUsername}
                    </a>

                    <div className="flex items-center gap-4">
                      {project.demoUrl && (
                        <a
                          href={project.demoUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="inline-flex items-center gap-1 font-medium text-[#09090B] hover:underline dark:text-[#ECEEF2]"
                        >
                          <span>Demo</span>
                          <ExternalLink className="h-3 w-3" />
                        </a>
                      )}
                      <a
                        href={project.repoUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => trackGithubClick("kode")}
                        className="inline-flex items-center gap-1 font-medium text-[#7B2FBE] hover:underline dark:text-[#C58BF2]"
                      >
                        <span>GitHub</span>
                        <ExternalLink className="h-3 w-3" />
                      </a>
                    </div>
                  </div>
                </article>
              ))}
            </div>
          ) : projects.length === 0 ? (
            <div className="border-b border-[#E4E4E7] py-16 dark:border-[#262930]">
              <div className="max-w-xl">
                <h2 className="text-xl font-semibold tracking-tight text-[#09090B] dark:text-[#ECEEF2]">
                  No approved projects yet
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A7B3]">
                  This showcase displays only verified community projects reviewed and merged into{" "}
                  <code className={`${mono.className} rounded-[3px] border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 text-xs dark:border-[#262930] dark:bg-[#16181C]`}>
                    ecocee/kode-showcase
                  </code>
                  . Open a Pull Request with your project metadata and screenshot to be featured.
                </p>
                <div className="mt-6 flex flex-wrap items-center gap-5">
                  <a
                    href={SHOWCASE_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    onClick={() => trackGithubClick("kode")}
                    className="inline-flex items-center rounded-[4px] bg-[#09090B] px-4 py-2 text-sm font-medium text-white hover:bg-[#27272A] dark:bg-[#ECEEF2] dark:text-[#09090B] dark:hover:bg-white"
                  >
                    Submit the first project
                  </a>
                  <Link
                    href="/kode/guide"
                    className="text-sm font-medium text-[#52525B] underline underline-offset-4 hover:text-[#09090B] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
                  >
                    Read Kode documentation
                  </Link>
                </div>
              </div>
            </div>
          ) : (
            <div className="border-b border-[#E4E4E7] py-14 dark:border-[#262930]">
              <p className="text-base font-medium">No matching projects found.</p>
              <p className="mt-1 text-sm text-[#52525B] dark:text-[#A1A7B3]">
                Try clearing your search query or selecting All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setCategory("all");
                  setQuery("");
                }}
                className="mt-4 rounded-[4px] border border-[#E4E4E7] px-3.5 py-1.5 text-xs font-medium text-[#09090B] hover:border-[#A1A1AA] dark:border-[#262930] dark:text-[#ECEEF2]"
              >
                Reset filters
              </button>
            </div>
          )}
        </section>

        {/* Submission & README Badge */}
        <section
          id="submit-guide"
          className="border-t border-[#E4E4E7] bg-[#FAFAFA] py-16 dark:border-[#262930] dark:bg-[#16181C]"
        >
          <div className="mx-auto max-w-[1240px] px-5 sm:px-8">
            <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
              <div>
                <h2 className="text-2xl font-semibold tracking-tight text-[#09090B] dark:text-[#ECEEF2]">
                  Submit via Pull Request
                </h2>
                <p className="mt-2.5 text-sm leading-relaxed text-[#52525B] dark:text-[#A1A7B3]">
                  Submissions are static and community-maintained in{" "}
                  <a
                    href={SHOWCASE_REPO_URL}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="underline underline-offset-4 hover:text-[#09090B] dark:hover:text-[#ECEEF2]"
                  >
                    ecocee/kode-showcase
                  </a>
                  . GitHub Actions validates your metadata before Ecocee reviews and merges.
                </p>

                <ol className="mt-6 space-y-4 border-t border-[#E4E4E7] pt-6 text-sm dark:border-[#262930]">
                  <li>
                    <span className="font-medium text-[#09090B] dark:text-[#ECEEF2]">
                      1. Fork the repository
                    </span>
                    <p className="mt-1 text-[#52525B] dark:text-[#A1A7B3]">
                      Add your project entry to the showcase JSON and include a 16:9 screenshot.
                    </p>
                  </li>
                  <li>
                    <span className="font-medium text-[#09090B] dark:text-[#ECEEF2]">
                      2. Pass CI validation
                    </span>
                    <p className="mt-1 text-[#52525B] dark:text-[#A1A7B3]">
                      GitHub Actions checks schema fields, Kode version, and repository links.
                    </p>
                  </li>
                  <li>
                    <span className="font-medium text-[#09090B] dark:text-[#ECEEF2]">
                      3. Review and publish
                    </span>
                    <p className="mt-1 text-[#52525B] dark:text-[#A1A7B3]">
                      Once approved and merged by Ecocee, your project appears on{" "}
                      <code className={mono.className}>kode.ecocee.in/showcase</code>.
                    </p>
                  </li>
                </ol>

                {/* Built with Kode README Badge */}
                <div className="mt-8 border-t border-[#E4E4E7] pt-6 dark:border-[#262930]">
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h3 className="text-sm font-semibold text-[#09090B] dark:text-[#ECEEF2]">
                        Built with Kode README badge
                      </h3>
                      <p className="mt-0.5 text-xs text-[#52525B] dark:text-[#A1A7B3]">
                        Add this markdown snippet to your project&apos;s README.md:
                      </p>
                    </div>
                    <Image
                      src="/kode/built-with-kode.svg"
                      alt="Built with Kode badge"
                      width={168}
                      height={28}
                      unoptimized
                    />
                  </div>

                  <div className="mt-3 flex items-center justify-between gap-3 rounded-[4px] border border-[#E4E4E7] bg-[#FFFFFF] px-3.5 py-2.5 text-xs dark:border-[#262930] dark:bg-[#111214]">
                    <code className={`${mono.className} overflow-x-auto whitespace-nowrap text-[#18181B] dark:text-[#E4E6EB]`}>
                      {BADGE_MARKDOWN}
                    </code>
                    <button
                      type="button"
                      onClick={handleCopyBadge}
                      aria-label="Copy Built with Kode README badge markdown"
                      className="inline-flex shrink-0 items-center gap-1.5 rounded-[4px] border border-[#E4E4E7] bg-[#FAFAFA] px-2.5 py-1 font-medium text-[#3F3F46] hover:border-[#A1A1AA] dark:border-[#262930] dark:bg-[#16181C] dark:text-[#A1A7B3]"
                    >
                      {copiedBadge ? (
                        <>
                          <Check className="h-3 w-3 text-[#116329] dark:text-[#7EE787]" />
                          <span>Copied</span>
                        </>
                      ) : (
                        <>
                          <Copy className="h-3 w-3" />
                          <span>Copy</span>
                        </>
                      )}
                    </button>
                  </div>
                </div>
              </div>

              {/* Right: Clean JSON Template */}
              <div className="overflow-hidden rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF] dark:border-[#262930] dark:bg-[#111214]">
                <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#F4F4F5] px-4 py-2.5 text-xs dark:border-[#262930] dark:bg-[#1C1F24]">
                  <span className={`${mono.className} font-medium text-[#27272A] dark:text-[#E4E6EB]`}>
                    project.json
                  </span>
                  <button
                    type="button"
                    onClick={handleCopyTemplate}
                    aria-label="Copy project.json template"
                    className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D4D4D8] bg-white px-2.5 py-1 font-medium text-[#3F3F46] hover:border-[#A1A1AA] dark:border-[#32363F] dark:bg-[#16181C] dark:text-[#A1A7B3]"
                  >
                    {copiedTemplate ? (
                      <>
                        <Check className="h-3 w-3 text-[#116329] dark:text-[#7EE787]" />
                        <span>Copied</span>
                      </>
                    ) : (
                      <>
                        <Copy className="h-3 w-3" />
                        <span>Copy</span>
                      </>
                    )}
                  </button>
                </div>
                <pre className={`${mono.className} overflow-x-auto p-5 text-[13px] leading-6 text-[#18181B] dark:text-[#E4E6EB]`}>
                  <code>{JSON_TEMPLATE}</code>
                </pre>
              </div>
            </div>
          </div>
        </section>
      </main>

      <KodeFooter version="0.3.12" />
    </div>
  );
}
