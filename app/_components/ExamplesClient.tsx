"use client";

import React, { useMemo, useState } from "react";
import Link from "next/link";
import { Check, Copy, ExternalLink, Terminal } from "lucide-react";
import {
  EXAMPLE_CATEGORIES,
  type ExampleCategory,
  type KodeExampleItem,
} from "@/lib/kode-examples-types";
import { DocsShell } from "../kode/_components/DocsShell";
import { CodeBlock } from "../kode/_components/KodeHighlight";

export function ExamplesClient({ examples }: { examples: KodeExampleItem[] }) {
  const [category, setCategory] = useState<ExampleCategory>("all");
  const [selectedId, setSelectedId] = useState<string>(examples[0]?.id ?? "hello");
  const [copiedCmd, setCopiedCmd] = useState(false);

  const visibleExamples = useMemo(() => {
    if (category === "all") return examples;
    return examples.filter((item) => item.category === category);
  }, [examples, category]);

  const activeExample =
    visibleExamples.find((item) => item.id === selectedId) ??
    visibleExamples[0] ??
    examples[0];

  const handleCopyCmd = async () => {
    if (!activeExample) return;
    try {
      await navigator.clipboard.writeText(activeExample.runCommand);
      setCopiedCmd(true);
      setTimeout(() => setCopiedCmd(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <DocsShell activeNav="docs">
      <div className="space-y-8">
        <header className="border-b border-[#E4E4E7] pb-6 dark:border-[#262930]">
          <div className="mb-2 flex items-center gap-2 font-mono text-xs text-[#71717A] dark:text-[#8B949E]">
            <span>Kode</span>
            <span>/</span>
            <span className="text-[#C2410C] dark:text-[#FB923C]">Examples</span>
          </div>
          <h1 className="text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl dark:text-[#ECEEF2]">
            Kode Examples
          </h1>
          <p className="mt-2.5 text-[15.5px] leading-7 text-[#52525B] dark:text-[#A1A7B3]">
            All {examples.length} programs from{" "}
            <code className="rounded-[3px] border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[13px] dark:border-[#262930] dark:bg-[#1C1F24]">
              examples/
            </code>
            — from hello world and CSV processing to concurrent channel pipelines and JSON HTTP APIs.
          </p>
        </header>

        {/* Category Filter Tabs */}
        <div
          role="tablist"
          aria-label="Filter examples by category"
          className="flex flex-wrap gap-2 border-b border-[#E4E4E7] pb-4 dark:border-[#262930]"
        >
          {EXAMPLE_CATEGORIES.map((cat) => {
            const active = category === cat.id;
            return (
              <button
                key={cat.id}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => {
                  setCategory(cat.id);
                  const first =
                    cat.id === "all"
                      ? examples[0]
                      : examples.find((e) => e.category === cat.id);
                  if (first) setSelectedId(first.id);
                }}
                className={`rounded-[4px] border px-3 py-1.5 text-xs font-medium transition-colors ${
                  active
                    ? "border-[#C2410C] bg-[#FFF7ED] text-[#C2410C] dark:border-[#F97316] dark:bg-[#1C1F24] dark:text-[#FB923C]"
                    : "border-[#E4E4E7] bg-[#FFFFFF] text-[#52525B] hover:border-[#D4D4D8] hover:text-[#09090B] dark:border-[#262930] dark:bg-[#16181C] dark:text-[#A1A7B3] dark:hover:text-[#ECEEF2]"
                }`}
              >
                {cat.label}
              </button>
            );
          })}
        </div>

        {/* Example Selector List */}
        <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
          {visibleExamples.map((item) => {
            const selected = item.id === activeExample?.id;
            return (
              <button
                key={item.id}
                type="button"
                onClick={() => setSelectedId(item.id)}
                className={`rounded-[6px] border p-3.5 text-left transition-colors ${
                  selected
                    ? "border-[#C2410C] bg-[#FFF7ED]/60 dark:border-[#F97316] dark:bg-[#1C1F24]"
                    : "border-[#E4E4E7] bg-[#FFFFFF] hover:border-[#D4D4D8] dark:border-[#262930] dark:bg-[#16181C] dark:hover:border-[#3F4450]"
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="text-sm font-semibold text-[#09090B] dark:text-[#ECEEF2]">
                    {item.title}
                  </span>
                  <span className="font-mono text-[11px] text-[#71717A] dark:text-[#8B949E]">
                    {item.file}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-xs leading-relaxed text-[#52525B] dark:text-[#A1A7B3]">
                  {item.summary}
                </p>
              </button>
            );
          })}
        </div>

        {/* Active Example Viewer */}
        {activeExample && (
          <div className="space-y-4">
            <div className="flex flex-wrap items-center justify-between gap-3 rounded-[6px] border border-[#E4E4E7] bg-[#F8FAFC] px-4 py-3 dark:border-[#262930] dark:bg-[#16181C]">
              <div className="flex items-center gap-2.5 font-mono text-xs text-[#18181B] dark:text-[#E4E6EB]">
                <Terminal className="h-3.5 w-3.5 text-[#C2410C] dark:text-[#F97316]" />
                <span>{activeExample.runCommand}</span>
              </div>

              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={handleCopyCmd}
                  className="inline-flex items-center gap-1.5 rounded-[4px] border border-[#D4D4D8] bg-white px-2.5 py-1 text-xs font-medium text-[#3F3F46] hover:border-[#A1A1AA] dark:border-[#32363F] dark:bg-[#111214] dark:text-[#A1A7B3]"
                >
                  {copiedCmd ? (
                    <>
                      <Check className="h-3 w-3 text-[#116329] dark:text-[#7EE787]" />
                      <span>Copied</span>
                    </>
                  ) : (
                    <>
                      <Copy className="h-3 w-3" />
                      <span>Copy command</span>
                    </>
                  )}
                </button>
                <a
                  href={activeExample.githubUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-flex items-center gap-1 text-xs font-medium text-[#C2410C] hover:underline dark:text-[#FB923C]"
                >
                  <span>GitHub</span>
                  <ExternalLink className="h-3 w-3" />
                </a>
              </div>
            </div>

            <CodeBlock
              filename={activeExample.file}
              language="kode"
              code={activeExample.code}
              showLineNumbers
            />

            <div className="flex items-center justify-between border-t border-[#E4E4E7] pt-5 text-xs text-[#71717A] dark:border-[#262930] dark:text-[#8B949E]">
              <span>Note: A Kode program&apos;s entry point is its top-level code, not fn main().</span>
              <Link href="/kode/guide" className="font-medium text-[#C2410C] hover:underline dark:text-[#FB923C]">
                Read Language Guide
              </Link>
            </div>
          </div>
        )}
      </div>
    </DocsShell>
  );
}
