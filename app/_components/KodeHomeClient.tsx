"use client";

import React, { useEffect, useState } from "react";
import { motion, useReducedMotion } from "framer-motion";
import { Check, Copy, ExternalLink } from "lucide-react";
import { KODE_MOTION } from "../../lib/kode-motion";

type OSKey = "macos" | "linux" | "windows";

interface InstallOption {
  id: OSKey;
  label: string;
  statusNote: string;
  command: string;
  prerequisites: string;
  secondaryLabel: string;
  secondaryHref: string;
}

const INSTALL_OPTIONS: InstallOption[] = [
  {
    id: "macos",
    label: "macOS",
    statusNote: "Tested on Apple Silicon (arm64); Intel builds from source.",
    command: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prerequisites:
      "Prebuilt arm64 archive avoids needing Rust. Building from source requires Rust 1.91+ and clang 15+.",
    secondaryLabel: "Browse latest releases",
    secondaryHref: "https://github.com/ecocee/Kode/releases/latest",
  },
  {
    id: "linux",
    label: "Linux",
    statusNote: "Tested on x86-64 (glibc tarball & .deb); arm64 builds from source.",
    command: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    prerequisites:
      "Prebuilt x86-64 tarball and .deb avoid needing Rust. Source builds require Rust 1.91+ and clang 15+ or gcc.",
    secondaryLabel: "Browse latest releases",
    secondaryHref: "https://github.com/ecocee/Kode/releases/latest",
  },
  {
    id: "windows",
    label: "Windows (Preview)",
    statusNote: "Preview: builds in CI, not yet verified by hand on a Windows machine.",
    command: "irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex",
    prerequisites:
      "setup.ps1 and Kode-Setup.exe install the compiler, offer LLVM clang and MinGW-w64 gcc via winget, and run kode doctor.",
    secondaryLabel: "Download Kode-Setup.exe (latest)",
    secondaryHref: "https://github.com/ecocee/Kode/releases/latest/download/Kode-Setup.exe",
  },
];

export function InstallTabs({ version }: { version: string }) {
  const [selected, setSelected] = useState<OSKey>("macos");
  const [copied, setCopied] = useState(false);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("win")) setSelected("windows");
    else if (ua.includes("linux")) setSelected("linux");
    else setSelected("macos");
  }, []);

  const current = INSTALL_OPTIONS.find((o) => o.id === selected) ?? INSTALL_OPTIONS[0];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(current.command);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  return (
    <div className="overflow-hidden rounded-[12px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)] text-[#F8F6FF]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] px-4 py-3">
        <div
          role="tablist"
          aria-label="Operating system install commands"
          className="inline-flex flex-wrap gap-1 rounded-[8px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink)] p-1"
        >
          {INSTALL_OPTIONS.map((opt) => {
            const isSelected = opt.id === selected;
            return (
              <button
                key={opt.id}
                type="button"
                role="tab"
                aria-selected={isSelected}
                onClick={() => {
                  setSelected(opt.id);
                  setCopied(false);
                }}
                className={`relative min-h-[40px] rounded-[6px] px-4 text-xs font-semibold transition-colors ${
                  isSelected ? "text-white" : "text-[var(--kode-muted-ink)] hover:text-[#F8F6FF]"
                }`}
              >
                {isSelected && (
                  <motion.span
                    layoutId="install-os-pill"
                    transition={KODE_MOTION.spring.snappy}
                    className="absolute inset-0 rounded-[6px] bg-[var(--kode-violet)]"
                  />
                )}
                <span className="relative z-10">{opt.label}</span>
              </button>
            );
          })}
        </div>

        <span className="font-mono text-xs font-medium text-[var(--kode-muted-ink)]">
          Target: v{version}
        </span>
      </div>

      <div className="p-5 sm:p-7">
        <div className="flex flex-col gap-3 rounded-[10px] border border-[var(--kode-border-ink)] bg-[var(--kode-ink-raised)] p-4 sm:flex-row sm:items-center sm:justify-between">
          <code className="overflow-x-auto font-mono text-[13px] leading-6 text-[#F8F6FF] whitespace-nowrap">
            {current.command}
          </code>
          <motion.button
            type="button"
            whileTap={reduced ? undefined : { scale: 0.96 }}
            transition={KODE_MOTION.spring.press}
            onClick={handleCopy}
            aria-label="Copy install command"
            className="kode-btn-primary inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[8px] px-5 text-xs font-bold"
          >
            {copied ? (
              <>
                <Check className="h-4 w-4" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-4 w-4" />
                <span>Copy</span>
              </>
            )}
          </motion.button>
        </div>

        <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--kode-muted-ink)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-semibold text-[#F8F6FF]">{current.statusNote}</p>
            <p className="mt-0.5 text-xs leading-5">{current.prerequisites}</p>
          </div>
          <a
            href={current.secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-semibold text-[var(--kode-violet-soft)] hover:underline"
          >
            <span>{current.secondaryLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
