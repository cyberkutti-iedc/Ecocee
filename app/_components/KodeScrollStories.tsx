"use client";

import React, { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { motion, useReducedMotion, useScroll } from "framer-motion";
import { RotateCcw } from "lucide-react";

interface TourStep {
  id: string;
  title: string;
  summary: string;
  filename: string;
  code: string;
  output: string;
}

const TOUR_STEPS: TourStep[] = [
  {
    id: "types",
    title: "Types & inference",
    summary:
      "64-bit int and float, bool, string, bytes. Types are inferred when unambiguous; numbers never convert silently.",
    filename: "types.kode",
    code: `n: int = 42\nf = 3.5                  // inferred float\nname = "Asha"\nprint("\${name} is \${n}")`,
    output: "Asha is 42",
  },
  {
    id: "optionals",
    title: "Optionals & narrowing",
    summary:
      "Use T? for values that may be none. Narrow with != none or supply defaults with ??.",
    filename: "optionals.kode",
    code: `score: int? = none\nscore = 5\nprint(score ?? 0)\nif score != none {\n    print(score + 1)\n}`,
    output: "5\n6",
  },
  {
    id: "classes",
    title: "Classes & interfaces",
    summary:
      "Reference types with default field values, named arguments, and explicit interface implementation.",
    filename: "classes.kode",
    code: `interface Greeter {\n    fn greet() -> string\n}\n\nclass User implements Greeter {\n    name: string\n    fn greet() -> string => "hi \${name}"\n}\n\nu = User(name: "Asha")\nprint(u.greet())`,
    output: "hi Asha",
  },
  {
    id: "web",
    title: "Built-in HTTP routing",
    summary:
      "Router, Request, Response, and serve() are built in—no extra import needed (from examples/web/api.kode).",
    filename: "examples/web/api.kode",
    code: `fn health(req: Request) -> Response {\n    return Response.text("ok")\n}\n\nroutes = Router()\nroutes.get("/health", health)\nserve(8080, routes)`,
    output: "listening on http://localhost:8080",
  },
  {
    id: "channels",
    title: "Tasks & channels",
    summary:
      "Spawn concurrent tasks and pass typed messages across Channel<T> with await.",
    filename: "channels.kode",
    code: `fn produce(out: Channel<int>) {\n    for i in 0..3 { send(out, i) }\n}\n\njobs: Channel<int> = channel()\nt = spawn produce(jobs)\nprint(recv(jobs), recv(jobs), recv(jobs))\nawait t`,
    output: "0 1 2",
  },
];

export function KodeLanguageScrollStory() {
  const [activeIdx, setActiveIdx] = useState(0);
  const containerRef = useRef<HTMLElement | null>(null);
  const stepRefs = useRef<(HTMLDivElement | null)[]>([]);
  const reduced = useReducedMotion();

  const { scrollYProgress } = useScroll({
    target: containerRef,
    offset: ["start center", "end center"],
  });

  useEffect(() => {
    if (typeof IntersectionObserver === "undefined") return;
    const observers: IntersectionObserver[] = [];

    stepRefs.current.forEach((el, idx) => {
      if (!el) return;
      const obs = new IntersectionObserver(
        ([entry]) => {
          if (entry.isIntersecting) setActiveIdx(idx);
        },
        { rootMargin: "-35% 0px -45% 0px", threshold: 0.1 }
      );
      obs.observe(el);
      observers.push(obs);
    });

    return () => observers.forEach((o) => o.disconnect());
  }, []);

  const active = TOUR_STEPS[activeIdx];

  return (
    <section ref={containerRef} id="tour" className="kode-surface-paper py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="max-w-2xl">
          <h2
            className="kode-section-h2 kode-text-ink font-bold text-[var(--kode-ink)]"
            style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
          >
            A small language that fits in your head.
          </h2>
        </div>

        <div className="mt-12 grid gap-10 lg:grid-cols-[20px_1fr_1.15fr] lg:items-start">
          {/* Vertical scroll progress rail */}
          <div className="hidden h-full py-2 lg:block">
            <div className="sticky top-28 h-64 w-[3px] overflow-hidden rounded-full bg-[var(--kode-border)]">
              <motion.div
                className="h-full w-full origin-top bg-[var(--kode-violet)]"
                style={reduced ? { scaleY: 1 } : { scaleY: scrollYProgress }}
              />
            </div>
          </div>

          {/* Step selector */}
          <div className="space-y-4">
            {TOUR_STEPS.map((step, idx) => {
              const isActive = idx === activeIdx;
              return (
                <div
                  key={step.id}
                  ref={(el) => {
                    stepRefs.current[idx] = el;
                  }}
                >
                  <button
                    type="button"
                    onClick={() => setActiveIdx(idx)}
                    className={`w-full rounded-[12px] border p-5 text-left transition-colors ${
                      isActive
                        ? "border-[var(--kode-violet)] bg-[var(--kode-paper-card)] shadow-[0_12px_30px_-15px_rgba(14,10,31,0.16)]"
                        : "border-[var(--kode-border)] bg-transparent hover:border-[var(--kode-violet)]"
                    }`}
                  >
                    <div className="flex items-center justify-between gap-3">
                      <h3 className="kode-text-ink text-lg font-semibold text-[var(--kode-ink)]">
                        {step.title}
                      </h3>
                      <span className="font-mono text-xs text-[var(--kode-muted-paper)]">
                        {step.filename}
                      </span>
                    </div>
                    <p className="mt-2 text-sm leading-6 text-[var(--kode-muted-paper)]">
                      {step.summary}
                    </p>
                  </button>
                </div>
              );
            })}
          </div>

          {/* Sticky code stage */}
          <div className="lg:sticky lg:top-24">
            <div className="overflow-hidden rounded-[14px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)] text-[#F8F6FF]">
              <div className="flex items-center justify-between border-b border-[var(--kode-border-ink)] px-5 py-3.5 font-mono text-xs">
                <span className="text-[#F8F6FF]">{active.filename}</span>
                <span className="text-[var(--kode-violet-soft)]">Expected output</span>
              </div>
              <pre className="overflow-x-auto p-6 font-mono text-[13.5px] leading-6">
                <code>{active.code}</code>
              </pre>
              <div className="border-t border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-6 py-4">
                <pre
                  className="font-mono text-[13px] leading-6"
                  style={{ color: "var(--kode-success)" }}
                >
                  <code>{active.output}</code>
                </pre>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

export function KodeToolingScrollStory({
  capturedWith,
  failingJson,
  fixedCode,
  fixedOutput,
  explainOutput,
}: {
  capturedWith: string;
  failingCode?: string;
  failingJson: string;
  fixedCode: string;
  fixedOutput: string;
  explainOutput: string;
}) {
  const [showExplain, setShowExplain] = useState(false);
  const [visibleLines, setVisibleLines] = useState(999);
  const reduced = useReducedMotion();

  const prettyJson = (() => {
    try {
      return JSON.stringify(JSON.parse(failingJson), null, 2);
    } catch {
      return failingJson;
    }
  })();

  const jsonLines = prettyJson.split("\n");

  const replayJson = () => {
    if (reduced) {
      setVisibleLines(jsonLines.length);
      return;
    }
    setVisibleLines(1);
  };

  useEffect(() => {
    if (reduced || visibleLines >= jsonLines.length) return;
    const t = window.setTimeout(() => setVisibleLines((v) => v + 1), 65);
    return () => window.clearTimeout(t);
  }, [visibleLines, jsonLines.length, reduced]);

  return (
    <section id="agents" className="kode-surface-purple py-24 sm:py-28">
      <div className="mx-auto max-w-[1200px] px-4 sm:px-6">
        <div className="flex flex-col gap-4 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <h2
              className="kode-section-h2 font-bold text-white"
              style={{ fontFamily: "var(--font-kode-display), sans-serif" }}
            >
              Built for humans and coding agents.
            </h2>
            <p className="mt-4 text-[17px] leading-[1.65] text-[var(--kode-purple-soft)]">
              Split-screen recorded output from{" "}
              <code className="font-mono text-sm text-white">{capturedWith}</code>: structured{" "}
              <code className="font-mono text-sm text-white">--format=json</code> diagnostics on the
              left, the verified fix and run output on the right.
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <button
              type="button"
              onClick={replayJson}
              className="inline-flex min-h-[44px] items-center gap-2 rounded-[8px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)] px-4 font-mono text-xs font-medium text-[#F8F6FF] hover:border-[var(--kode-violet-soft)]"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              <span>Replay JSON</span>
            </button>
            <button
              type="button"
              onClick={() => setShowExplain((v) => !v)}
              className="kode-btn-primary inline-flex min-h-[44px] items-center rounded-[8px] px-4 font-mono text-xs font-semibold"
            >
              {showExplain ? "Show JSON fix" : "Show kode explain E0220"}
            </button>
          </div>
        </div>

        {/* Split-screen recorded JSON vs Recorded Fix */}
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <div className="overflow-hidden rounded-[12px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)]">
            <div className="flex items-center justify-between border-b border-[var(--kode-border-ink)] px-5 py-3 font-mono text-xs">
              <span className="text-[var(--kode-violet-soft)]">
                $ kode check --format=json app.kode
              </span>
              <span className="text-[var(--kode-muted-ink)]">Recorded ({capturedWith})</span>
            </div>
            <pre className="min-h-[260px] overflow-x-auto p-5 font-mono text-[13px] leading-6 text-[#F8F6FF]">
              <code>
                {jsonLines
                  .slice(0, reduced ? jsonLines.length : visibleLines)
                  .join("\n")}
              </code>
            </pre>
            <div className="border-t border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-5 py-3 font-mono text-xs text-[var(--kode-muted-ink)]">
              Failing line in app.kode:{" "}
              <code style={{ color: "var(--kode-error)" }}>return u.name</code>
            </div>
          </div>

          <div className="overflow-hidden rounded-[12px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)]">
            <div className="flex items-center justify-between border-b border-[var(--kode-border-ink)] px-5 py-3 font-mono text-xs">
              <span style={{ color: "var(--kode-success)" }}>
                {showExplain ? "$ kode explain E0220" : "Recorded fix -> kode run app.kode"}
              </span>
              <span className="text-[var(--kode-muted-ink)]">Recorded ({capturedWith})</span>
            </div>
            {showExplain ? (
              <pre className="min-h-[260px] overflow-x-auto p-5 font-mono text-[13px] leading-6 text-[#F8F6FF] whitespace-pre-wrap">
                <code>{explainOutput}</code>
              </pre>
            ) : (
              <>
                <pre className="overflow-x-auto p-5 font-mono text-[13px] leading-6 text-[#F8F6FF]">
                  <code>{fixedCode}</code>
                </pre>
                <div
                  className="border-t border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-5 py-4 font-mono text-xs"
                  style={{ color: "var(--kode-success)" }}
                >
                  $ kode run app.kode → {fixedOutput}
                </div>
              </>
            )}
          </div>
        </div>

        {/* Honest TODO for real VS Code extension screenshot */}
        <div className="mt-6 flex flex-col gap-3 rounded-[12px] border border-dashed border-[var(--kode-purple-soft)]/40 bg-[var(--kode-ink)]/70 p-5 sm:flex-row sm:items-center sm:justify-between">
          <div className="text-sm text-[var(--kode-purple-soft)]">
            <strong className="text-white">VS Code extension (ECOCEE.kode)</strong> — powered by{" "}
            <code className="font-mono text-xs text-white">kode lsp</code> over stdio.{" "}
            {/* TODO: capture real screenshot of ECOCEE.kode in VS Code */}
            <span className="font-mono text-xs text-[var(--kode-muted-ink)]">
              (TODO: add real editor screenshot asset)
            </span>
          </div>
          <div className="flex flex-wrap gap-4 text-sm">
            <a
              href="https://marketplace.visualstudio.com/items?itemName=ECOCEE.kode"
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-white underline underline-offset-4"
            >
              VS Code Marketplace →
            </a>
            <Link
              href="/kode/errors"
              className="font-medium text-[var(--kode-violet-soft)] hover:underline"
            >
              Error index →
            </Link>
          </div>
        </div>
      </div>
    </section>
  );
}
