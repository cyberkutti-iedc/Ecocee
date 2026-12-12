"use client";

import React, { useEffect, useState } from "react";
import { Check, Copy, ExternalLink } from "lucide-react";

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

  useEffect(() => {
    if (typeof navigator === "undefined") return;
    const ua = navigator.userAgent.toLowerCase();
    if (ua.includes("win")) setSelected("windows");
    else if (ua.includes("linux")) setSelected("linux");
    else setSelected("macos");
  }, []);

  const currentIdx = INSTALL_OPTIONS.findIndex((o) => o.id === selected);
  const current = INSTALL_OPTIONS[currentIdx] ?? INSTALL_OPTIONS[0];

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
    <div className="overflow-hidden rounded-[10px] border border-[var(--kode-border)] bg-[var(--kode-surface)] shadow-[0_10px_30px_-15px_rgba(11,13,16,0.08)]">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-[var(--kode-border)] bg-[var(--kode-surface-raised)] px-3 py-2">
        <div
          role="tablist"
          aria-label="Operating system install commands"
          className="relative grid grid-cols-3 rounded-[6px] border border-[var(--kode-border)] bg-[var(--kode-surface)] p-1"
        >
          <span
            aria-hidden="true"
            className="kode-tab-pill pointer-events-none absolute top-1 bottom-1 left-1 w-[calc((100%-8px)/3)] rounded-[4px] bg-[#0B0D10] dark:bg-[#FF5B1F]"
            style={{
              transform: `translate3d(${currentIdx * 100}%, 0, 0)`,
            }}
          />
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
                className={`relative z-10 min-h-[38px] px-3 py-1.5 text-xs font-semibold transition-colors sm:px-4 ${
                  isSelected
                    ? "text-white dark:text-[#0B0D10]"
                    : "text-[var(--kode-muted)] hover:text-[var(--kode-text)]"
                }`}
              >
                {opt.label}
              </button>
            );
          })}
        </div>

        <span className="px-2 font-mono text-xs text-[var(--kode-muted)]">
          Target: v{version}
        </span>
      </div>

      <div className="p-5 sm:p-6">
        <div className="flex flex-col gap-3 rounded-[8px] border border-[#252A34] bg-[#0B0D10] p-4 sm:flex-row sm:items-center sm:justify-between">
          <code className="overflow-x-auto font-mono text-[13px] leading-6 text-[#F4F5F7] whitespace-nowrap">
            {current.command}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy install command"
            className="kode-press inline-flex min-h-[44px] shrink-0 items-center justify-center gap-2 rounded-[6px] bg-[#FF5B1F] px-4 text-xs font-semibold text-[#0B0D10] hover:bg-[#FF733F]"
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
          </button>
        </div>

        <div className="mt-4 flex flex-col gap-2 text-sm text-[var(--kode-muted)] sm:flex-row sm:items-center sm:justify-between">
          <div>
            <p className="font-medium text-[var(--kode-text)]">{current.statusNote}</p>
            <p className="mt-0.5 text-xs leading-5">{current.prerequisites}</p>
          </div>
          <a
            href={current.secondaryHref}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-flex min-h-[44px] shrink-0 items-center gap-1.5 text-sm font-medium text-[var(--kode-ember-text)] hover:underline"
          >
            <span>{current.secondaryLabel}</span>
            <ExternalLink className="h-3.5 w-3.5" />
          </a>
        </div>
      </div>
    </div>
  );
}
