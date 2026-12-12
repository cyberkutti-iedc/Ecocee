"use client";

import React, { useState } from "react";
import { Terminal } from "lucide-react";
import { ExpandingCopyButton } from "../../_components/motion-primitives";
import type { DocLanguage } from "../docs-types";

type TokenKind =
  | "plain"
  | "comment"
  | "string"
  | "keyword"
  | "type"
  | "number"
  | "fn"
  | "operator";

interface Token {
  kind: TokenKind;
  value: string;
}

const KODE_KEYWORDS = new Set([
  "fn",
  "class",
  "struct",
  "enum",
  "if",
  "else",
  "for",
  "while",
  "in",
  "return",
  "throw",
  "try",
  "catch",
  "import",
  "pub",
  "mut",
  "async",
  "spawn",
  "await",
  "match",
  "is",
  "interface",
  "implements",
  "const",
  "break",
  "continue",
  "true",
  "false",
  "none",
  "and",
  "or",
  "not",
  "self",
]);

const KODE_TYPES = new Set([
  "int",
  "float",
  "bool",
  "string",
  "bytes",
  "void",
  "Error",
  "Channel",
  "Task",
  "StringBuilder",
  "Router",
  "Request",
  "Response",
  "Box",
  "User",
  "Status",
]);

const SHELL_KEYWORDS = new Set(["curl", "irm", "iex", "sh", "git", "cd", "cargo", "kode"]);

function tokenizeLine(line: string, language: DocLanguage): Token[] {
  if (language === "text") return [{ kind: "plain", value: line }];

  const tokens: Token[] = [];
  let i = 0;

  while (i < line.length) {
    const ch = line[i];

    // Comments (# for kode/bash/toml/powershell, // for kode)
    if (ch === "#" || (language === "kode" && line.slice(i, i + 2) === "//")) {
      tokens.push({ kind: "comment", value: line.slice(i) });
      break;
    }

    // Strings ("..." or '...')
    if (ch === '"' || ch === "'") {
      const quote = ch;
      let j = i + 1;
      while (j < line.length) {
        if (line[j] === "\\" && j + 1 < line.length) {
          j += 2;
          continue;
        }
        if (line[j] === quote) {
          j += 1;
          break;
        }
        j += 1;
      }
      tokens.push({ kind: "string", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Numbers
    if (/[0-9]/.test(ch) && (i === 0 || !/[A-Za-z0-9_]/.test(line[i - 1]))) {
      let j = i;
      while (j < line.length && /[0-9._]/.test(line[j])) j += 1;
      tokens.push({ kind: "number", value: line.slice(i, j) });
      i = j;
      continue;
    }

    // Identifiers & keywords
    if (/[A-Za-z_]/.test(ch)) {
      let j = i;
      while (j < line.length && /[A-Za-z0-9_-]/.test(line[j])) {
        if (line[j] === "-" && language !== "bash" && language !== "powershell") break;
        j += 1;
      }
      const word = line.slice(i, j);

      if (language === "kode") {
        if (KODE_KEYWORDS.has(word)) {
          tokens.push({ kind: "keyword", value: word });
        } else if (KODE_TYPES.has(word) || /^[A-Z][A-Za-z0-9_]*$/.test(word)) {
          tokens.push({ kind: "type", value: word });
        } else if (line[j] === "(") {
          tokens.push({ kind: "fn", value: word });
        } else {
          tokens.push({ kind: "plain", value: word });
        }
      } else if (language === "bash" || language === "powershell") {
        if (SHELL_KEYWORDS.has(word)) {
          tokens.push({ kind: "keyword", value: word });
        } else if (word.startsWith("--") || word.startsWith("-")) {
          tokens.push({ kind: "type", value: word });
        } else {
          tokens.push({ kind: "plain", value: word });
        }
      } else if (language === "toml") {
        if (i === 0 && line.trimStart().startsWith("[")) {
          tokens.push({ kind: "keyword", value: word });
        } else {
          tokens.push({ kind: "plain", value: word });
        }
      } else {
        tokens.push({ kind: "plain", value: word });
      }
      i = j;
      continue;
    }

    // Multi-char operators
    const two = line.slice(i, i + 2);
    if (["->", "=>", "??", "?.", "..", "==", "!=", ">=", "<=", "|>"].includes(two)) {
      tokens.push({ kind: "operator", value: two });
      i += 2;
      continue;
    }

    if ("=+-*/%<>!&|?:".includes(ch)) {
      tokens.push({ kind: "operator", value: ch });
      i += 1;
      continue;
    }

    tokens.push({ kind: "plain", value: ch });
    i += 1;
  }

  return tokens;
}

const TOKEN_CLASS: Record<TokenKind, string> = {
  plain: "text-[#09090B]",
  comment: "italic text-[#64748B]",
  string: "text-[#15803D]",
  keyword: "font-medium text-[#1D4ED8]",
  type: "text-[#0F766E]",
  number: "text-[#B45309]",
  fn: "text-[#1E40AF]",
  operator: "text-[#52525B]",
};

export function CodeBlock({
  filename,
  language,
  code,
  output,
  showLineNumbers = false,
  status,
}: {
  filename?: string;
  language: DocLanguage;
  code: string;
  output?: string;
  showLineNumbers?: boolean;
  status?: "runs" | "preview" | "planned";
}) {
  const [copied, setCopied] = useState(false);

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      // Clipboard API unavailable
    }
  };

  const lines = code.split("\n");
  const langLabel = language.toUpperCase();

  const statusLabel =
    status === "runs"
      ? "Runs on v0.3.12"
      : status === "preview"
      ? "Preview"
      : status === "planned"
      ? "Planned"
      : null;

  return (
    <div className="my-5 space-y-2.5">
      <div className="overflow-hidden rounded-[6px] border border-[#E4E4E7] bg-[#FAFAFA]">
        {/* Header bar */}
        <div className="flex items-center justify-between border-b border-[#E4E4E7] bg-[#F4F4F5] px-3.5 py-2">
          <div className="flex items-center gap-2 text-xs">
            {filename && (
              <span className="font-mono font-medium text-[#09090B]">
                {filename}
              </span>
            )}
            <span className="rounded-[3px] border border-[#D4D4D8] bg-white px-1.5 py-0.5 font-mono text-[10px] font-medium tracking-wide text-[#52525B]">
              {langLabel}
            </span>
            {statusLabel && (
              <span className="rounded-[3px] border border-[#BFDBFE] bg-[#EFF6FF] px-1.5 py-0.5 font-mono text-[10px] font-medium text-[#1D4ED8]">
                {statusLabel}
              </span>
            )}
          </div>
          <ExpandingCopyButton
            copied={copied}
            onClick={handleCopy}
            ariaLabel="Copy code to clipboard"
            className="border border-[#D4D4D8] bg-white text-[11px] text-[#3F3F46] hover:border-[#A1A1AA] hover:text-[#09090B]"
          />
        </div>

        {/* Code body */}
        <div className="overflow-x-auto py-3.5 text-[13.5px] leading-6">
          <pre className="font-mono">
            <code>
              {lines.map((line, idx) => {
                const tokens = tokenizeLine(line, language);
                return (
                  <div key={idx} className="flex px-4 hover:bg-[#F4F4F5]/70">
                    {showLineNumbers && (
                      <span
                        aria-hidden="true"
                        className="mr-4 w-6 shrink-0 select-none text-right text-xs leading-6 text-[#A1A1AA]"
                      >
                        {idx + 1}
                      </span>
                    )}
                    <span className="whitespace-pre">
                      {tokens.length === 0 ? " " : tokens.map((t, ti) => (
                        <span key={ti} className={TOKEN_CLASS[t.kind]}>
                          {t.value}
                        </span>
                      ))}
                    </span>
                  </div>
                );
              })}
            </code>
          </pre>
        </div>
      </div>

      {/* Separate Output Block */}
      {output && (
        <div className="overflow-hidden rounded-[6px] border border-[#E4E4E7] bg-[#FFFFFF]">
          <div className="flex items-center gap-2 border-b border-[#E4E4E7] bg-[#FAFAFA] px-3.5 py-1.5 text-[11px] font-mono font-medium uppercase tracking-wider text-[#52525B]">
            <Terminal className="h-3.5 w-3.5 text-[#1D4ED8]" />
            <span>Output</span>
          </div>
          <pre className="overflow-x-auto px-4 py-3 font-mono text-[13px] leading-6 text-[#09090B]">
            {output}
          </pre>
        </div>
      )}
    </div>
  );
}

