"use client";

import React, { useState } from "react";
import { Check, Copy } from "lucide-react";

const GH = "https://github.com/ecocee/Kode";

type OsKey = "mac" | "linux" | "windows";

const INSTALL_TABS: Record<
  OsKey,
  {
    label: string;
    status: string;
    command: string;
    requirements: string;
    verify: string;
  }
> = {
  mac: {
    label: "macOS",
    status: "Supported (arm64 prebuilt; Intel from source)",
    command: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    requirements:
      "Prebuilt release does not require Rust. Requires Xcode Command Line Tools (clang) on PATH. Building from source requires Rust 1.91+ and clang 15+.",
    verify: "kode doctor",
  },
  linux: {
    label: "Linux",
    status: "Supported (x86-64 tarball & .deb; arm64 from source)",
    command: "curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh",
    requirements:
      "Prebuilt release does not require Rust. Requires clang 15+ or gcc on PATH. Building from source requires Rust 1.91+ and clang 15+.",
    verify: "kode doctor",
  },
  windows: {
    label: "Windows (Preview)",
    status: "Preview (CI builds; not yet verified by hand)",
    command: "irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex",
    requirements:
      "Prebuilt release does not require Rust. setup.ps1 and Kode-Setup.exe offer LLVM clang and MinGW-w64 gcc via winget, set KODE_CLANG/KODE_CC, and run kode doctor.",
    verify: "kode doctor",
  },
};

export function InstallTabs({ version }: { version: string }) {
  const [os, setOs] = useState<OsKey>("mac");
  const [copied, setCopied] = useState(false);
  const active = INSTALL_TABS[os];

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(active.command);
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    } catch {
      // Clipboard unavailable
    }
  };

  return (
    <div className="rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF]">
      <div
        role="tablist"
        aria-label="Operating system install instructions"
        className="flex flex-wrap border-b border-[#E4E4E7] bg-[#FAFAFA] px-4 pt-2"
      >
        {(["mac", "linux", "windows"] as OsKey[]).map((key) => {
          const selected = os === key;
          return (
            <button
              key={key}
              type="button"
              role="tab"
              aria-selected={selected}
              onClick={() => {
                setOs(key);
                setCopied(false);
              }}
              className={`min-h-[44px] border-b-2 px-4 text-sm font-medium transition-colors ${
                selected
                  ? "border-[#1D4ED8] text-[#1D4ED8]"
                  : "border-transparent text-[#52525B] hover:text-[#09090B]"
              }`}
            >
              {INSTALL_TABS[key].label}
            </button>
          );
        })}
      </div>

      <div role="tabpanel" className="space-y-4 p-5 sm:p-6">
        <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-[#52525B]">
          <span>Status: <strong className="font-medium text-[#09090B]">{active.status}</strong></span>
          <span>Target release: <code className="font-mono">v{version}</code></span>
        </div>

        <div className="flex items-center justify-between gap-3 rounded-[4px] border border-[#E4E4E7] bg-[#18181B] px-4 py-3 text-xs text-[#F4F4F5] sm:text-[13px]">
          <code className="overflow-x-auto whitespace-nowrap font-mono">
            {active.command}
          </code>
          <button
            type="button"
            onClick={handleCopy}
            aria-label="Copy install command"
            className="inline-flex min-h-[36px] shrink-0 items-center gap-1.5 rounded-[4px] border border-white/20 bg-white/5 px-3 text-xs font-medium text-white hover:bg-white/15"
          >
            {copied ? (
              <>
                <Check className="h-3.5 w-3.5 text-[#4ADE80]" />
                <span>Copied</span>
              </>
            ) : (
              <>
                <Copy className="h-3.5 w-3.5" />
                <span>Copy</span>
              </>
            )}
          </button>
        </div>

        <p className="text-sm leading-relaxed text-[#52525B]">{active.requirements}</p>

        <div className="flex flex-wrap items-center justify-between gap-4 border-t border-[#E4E4E7] pt-4 text-xs text-[#52525B]">
          <span>
            Verify toolchain after install:{" "}
            <code className="rounded-[3px] border border-[#E4E4E7] bg-[#FAFAFA] px-1.5 py-0.5 font-mono text-[#09090B]">
              {active.verify}
            </code>
          </span>
          <div className="flex flex-wrap gap-4">
            <a
              href={`${GH}/releases/latest`}
              target="_blank"
              rel="noopener noreferrer"
              className="font-medium text-[#1D4ED8] hover:underline"
            >
              All release archives &amp; SHA256SUMS.txt
            </a>
            {os === "windows" && (
              <a
                href={`${GH}/releases/latest/download/Kode-Setup.exe`}
                className="font-medium text-[#1D4ED8] hover:underline"
              >
                Download Kode-Setup.exe
              </a>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

