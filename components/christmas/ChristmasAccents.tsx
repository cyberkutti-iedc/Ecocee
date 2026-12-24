"use client";

import React from "react";
import Link from "next/link";

/**
 * Clean, architectural Winter 2026 Release section (zero AI/vibe-code card slop).
 */
export function HolidayReleaseSection({
  variant = "ecocee",
}: {
  variant?: "ecocee" | "kode";
}) {
  const isKode = variant === "kode";

  if (isKode) {
    return (
      <section
        aria-labelledby="holiday-kode-heading"
        className="border-b border-[#1E0A33]/10 bg-[#F9F6FC] py-16 text-[#1E0A33] dark:border-[#F4ECFC]/10 dark:bg-[#160A24] dark:text-[#F4ECFC] lg:py-20"
      >
        <div className="mx-auto max-w-[1320px] px-5 sm:px-8 lg:px-10">
          <div className="grid gap-10 lg:grid-cols-[1.1fr_1.9fr] lg:items-start">
            <div>
              <h2
                id="holiday-kode-heading"
                className="text-[clamp(1.75rem,3.2vw,2.5rem)] font-medium leading-[1.12] tracking-[-0.03em]"
              >
                Winter 2026 release: Kode v0.3.16
              </h2>
              <p className="mt-3 max-w-md text-base leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                What shipped ahead of the holidays across the compiler, browser playground, and installer.
              </p>
            </div>

            <div className="grid divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E] sm:grid-cols-3 sm:divide-x sm:divide-y-0">
              <div className="p-6">
                <h3 className="text-sm font-semibold tracking-tight">One-line setup</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                  Install or uninstall directly from <code className="font-mono text-xs">kode.ecocee.in/setup.sh</code> and <code className="font-mono text-xs">setup.ps1</code>.
                </p>
                <Link
                  href="#start"
                  className="mt-4 inline-block text-xs font-medium underline decoration-[#7B2FBE]/50 underline-offset-4 hover:text-[#7B2FBE] dark:hover:text-[#C58BF2]"
                >
                  Install Kode
                </Link>
              </div>

              <div className="p-6">
                <h3 className="text-sm font-semibold tracking-tight">Live Playground</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                  Type-check as you edit and run real compiled binaries in the browser without local setup.
                </p>
                <Link
                  href="/kode/playground"
                  className="mt-4 inline-block text-xs font-medium underline decoration-[#7B2FBE]/50 underline-offset-4 hover:text-[#7B2FBE] dark:hover:text-[#C58BF2]"
                >
                  Open Playground
                </Link>
              </div>

              <div className="p-6">
                <h3 className="text-sm font-semibold tracking-tight">Community Showcase</h3>
                <p className="mt-2 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                  Explore CLI tools and experiments compiled with Kode and submitted by developers.
                </p>
                <Link
                  href="/kode/showcase"
                  className="mt-4 inline-block text-xs font-medium underline decoration-[#7B2FBE]/50 underline-offset-4 hover:text-[#7B2FBE] dark:hover:text-[#C58BF2]"
                >
                  Browse Showcase
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>
    );
  }

  return (
    <section
      aria-labelledby="holiday-ecocee-heading"
      className="border-y border-black/10 bg-[#FAFAFA] py-20 text-[#171717]"
    >
      <div className="mx-auto max-w-[1600px] px-6 sm:px-10 lg:px-16 xl:px-24">
        <div className="grid gap-12 lg:grid-cols-12 lg:items-start">
          <div className="lg:col-span-5">
            <h2
              id="holiday-ecocee-heading"
              className="text-[clamp(2rem,3.6vw,3rem)] font-medium leading-[1.08] tracking-[-0.03em]"
              style={{ fontFamily: "var(--font-display)" }}
            >
              Winter 2026 engineering highlights.
            </h2>
            <p className="mt-4 max-w-md text-base leading-relaxed text-[#52525B]">
              Closing the year with production AI systems, private infrastructure deployments, and Kode v0.3.16.
            </p>
          </div>

          <div className="grid divide-y divide-black/10 border border-black/10 bg-white sm:grid-cols-3 sm:divide-x sm:divide-y-0 lg:col-span-7">
            <div className="p-7">
              <h3 className="text-sm font-semibold text-black">Kode Language v0.3.16</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Single-binary native compiler with reference-counted memory and JSON diagnostics for agents.
              </p>
              <Link
                href="/kode"
                className="mt-5 inline-block border-b border-black pb-0.5 text-xs font-medium text-black hover:border-black/40"
              >
                Explore Kode
              </Link>
            </div>

            <div className="p-7">
              <h3 className="text-sm font-semibold text-black">Private AI &amp; Agents</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                On-premise inference pipelines and workflow automation engineered for Indian enterprises.
              </p>
              <Link
                href="/solutions/private-ai-infrastructure"
                className="mt-5 inline-block border-b border-black pb-0.5 text-xs font-medium text-black hover:border-black/40"
              >
                View Solutions
              </Link>
            </div>

            <div className="p-7">
              <h3 className="text-sm font-semibold text-black">Embedded &amp; Edge</h3>
              <p className="mt-2 text-sm leading-relaxed text-[#52525B]">
                Deterministic firmware and edge telemetry systems built in Ernakulam, Kerala.
              </p>
              <Link
                href="/solutions/edge-computing-solutions"
                className="mt-5 inline-block border-b border-black pb-0.5 text-xs font-medium text-black hover:border-black/40"
              >
                Edge Systems
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}

/**
 * Clean holiday banner for both Ecocee and Kode footers.
 */
export function ChristmasFooterBanner({
  variant = "ecocee",
}: {
  variant?: "ecocee" | "kode";
}) {
  const isKode = variant === "kode";

  return (
    <div
      className={`border-b py-4 ${
        isKode
          ? "border-white/10 bg-[#1B0B2E]/60"
          : "border-white/15 bg-[#140707]"
      }`}
    >
      <div className="mx-auto flex max-w-[1320px] flex-col items-center justify-between gap-2 px-6 text-center sm:flex-row sm:text-left lg:px-10">
        <p className="text-xs font-medium tracking-wide text-white/90 sm:text-sm">
          {isKode
            ? "Merry Christmas & Happy Holidays from the Kode team."
            : "Merry Christmas & Happy New Year from Ecocee."}
        </p>
        <span
          className={`text-[11px] font-semibold uppercase tracking-[0.16em] ${
            isKode ? "text-[#F5A623]" : "text-[#FCA5A5]"
          }`}
        >
          Winter 2026
        </span>
      </div>
    </div>
  );
}
