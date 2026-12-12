import React from "react";
import { CodeBlock } from "../kode/_components/KodeHighlight";
import type { DocLanguage } from "../kode/docs-types";

function mapLanguage(lang: string): DocLanguage {
  const norm = lang.trim().toLowerCase();
  if (norm === "kode") return "kode";
  if (norm === "sh" || norm === "bash" || norm === "zsh" || norm === "shell") return "bash";
  if (norm === "ps1" || norm === "powershell") return "powershell";
  if (norm === "toml") return "toml";
  return "text";
}

function slugifyHeading(text: string): string {
  return text
    .toLowerCase()
    .replace(/[^a-z0-9\s-]/g, "")
    .trim()
    .replace(/\s+/g, "-");
}

function renderInline(text: string, githubBaseUrl?: string): React.ReactNode[] {
  const parts: React.ReactNode[] = [];
  // Match inline code, links, bold, or italic
  const tokenRegex = /(`[^`]+`|\[[^\]]+\]\([^)]+\)|\*\*[^*]+\*\*|\*[^*]+\*)/g;
  let lastIndex = 0;
  let match: RegExpExecArray | null;
  let keyIdx = 0;

  while ((match = tokenRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push(text.slice(lastIndex, match.index));
    }

    const token = match[0];
    if (token.startsWith("`") && token.endsWith("`")) {
      parts.push(
        <code
          key={keyIdx++}
          className="rounded-[4px] border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[13px] text-[#09090B]"
        >
          {token.slice(1, -1)}
        </code>
      );
    } else if (token.startsWith("[")) {
      const linkMatch = /^\[([^\]]+)\]\(([^)]+)\)$/.exec(token);
      if (linkMatch) {
        const label = linkMatch[1];
        let href = linkMatch[2];
        const isExternal = href.startsWith("http://") || href.startsWith("https://");
        if (!isExternal && !href.startsWith("/") && !href.startsWith("#") && githubBaseUrl) {
          href = `${githubBaseUrl.replace(/\/$/, "")}/${href.replace(/^\.\//, "")}`;
        }
        parts.push(
          <a
            key={keyIdx++}
            href={href}
            target={href.startsWith("http") ? "_blank" : undefined}
            rel={href.startsWith("http") ? "noopener noreferrer" : undefined}
            className="text-[#1D4ED8] underline decoration-[#BFDBFE] underline-offset-4 hover:decoration-[#1D4ED8]"
          >
            {label}
          </a>
        );
      } else {
        parts.push(token);
      }
    } else if (token.startsWith("**") && token.endsWith("**")) {
      parts.push(
        <strong key={keyIdx++} className="font-semibold text-[#09090B]">
          {token.slice(2, -2)}
        </strong>
      );
    } else if (token.startsWith("*") && token.endsWith("*")) {
      parts.push(
        <em key={keyIdx++} className="italic">
          {token.slice(1, -1)}
        </em>
      );
    }

    lastIndex = match.index + token.length;
  }

  if (lastIndex < text.length) {
    parts.push(text.slice(lastIndex));
  }

  return parts;
}

function splitTableRow(line: string): string[] {
  return line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((cell) => cell.trim());
}

function isTableSeparator(line: string): boolean {
  return /^\|?(\s*:?-{2,}:?\s*\|)+\s*:?-{2,}:?\s*\|?$/.test(line.trim());
}

export function MarkdownView({
  content,
  skipFirstH1 = false,
  githubBaseUrl = "https://github.com/ecocee/Kode/blob/main/docs",
}: {
  content: string;
  skipFirstH1?: boolean;
  githubBaseUrl?: string;
}) {
  const lines = content.replace(/\r\n/g, "\n").split("\n");
  const blocks: React.ReactNode[] = [];
  let i = 0;
  let skippedH1 = false;
  let keyCounter = 0;

  while (i < lines.length) {
    const line = lines[i];
    const trimmed = line.trim();

    if (!trimmed) {
      i += 1;
      continue;
    }

    // Fenced code block
    const fenceMatch = /^(```|~~~)(.*)$/.exec(trimmed);
    if (fenceMatch) {
      const fence = fenceMatch[1];
      const lang = fenceMatch[2].trim();
      const codeLines: string[] = [];
      i += 1;
      while (i < lines.length && !lines[i].trim().startsWith(fence)) {
        codeLines.push(lines[i]);
        i += 1;
      }
      if (i < lines.length) i += 1;
      blocks.push(
        <CodeBlock
          key={keyCounter++}
          language={mapLanguage(lang)}
          code={codeLines.join("\n")}
        />
      );
      continue;
    }

    // Horizontal rule
    if (/^([-*_])\1{2,}$/.test(trimmed)) {
      blocks.push(<hr key={keyCounter++} className="my-8 border-[#E4E4E7]" />);
      i += 1;
      continue;
    }

    // Heading
    const headingMatch = /^(#{1,4})\s+(.+)$/.exec(trimmed);
    if (headingMatch) {
      const level = headingMatch[1].length;
      const text = headingMatch[2].trim();
      i += 1;
      if (level === 1 && skipFirstH1 && !skippedH1) {
        skippedH1 = true;
        continue;
      }
      const id = slugifyHeading(text);
      if (level === 1) {
        blocks.push(
          <h1
            key={keyCounter++}
            id={id}
            className="mt-8 mb-4 text-2xl font-semibold tracking-tight text-[#09090B] sm:text-3xl"
          >
            {renderInline(text, githubBaseUrl)}
          </h1>
        );
      } else if (level === 2) {
        blocks.push(
          <h2
            key={keyCounter++}
            id={id}
            className="mt-10 mb-3 border-b border-[#E4E4E7] pb-2 text-xl font-semibold tracking-tight text-[#09090B]"
          >
            {renderInline(text, githubBaseUrl)}
          </h2>
        );
      } else if (level === 3) {
        blocks.push(
          <h3
            key={keyCounter++}
            id={id}
            className="mt-7 mb-2 text-[17px] font-semibold text-[#09090B]"
          >
            {renderInline(text, githubBaseUrl)}
          </h3>
        );
      } else {
        blocks.push(
          <h4
            key={keyCounter++}
            id={id}
            className="mt-5 mb-2 text-[15px] font-semibold text-[#09090B]"
          >
            {renderInline(text, githubBaseUrl)}
          </h4>
        );
      }
      continue;
    }

    // Markdown table
    if (trimmed.includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1])) {
      const headers = splitTableRow(trimmed);
      i += 2;
      const rows: string[][] = [];
      while (i < lines.length && lines[i].trim().includes("|") && lines[i].trim() !== "") {
        rows.push(splitTableRow(lines[i]));
        i += 1;
      }
      blocks.push(
        <div
          key={keyCounter++}
          className="my-5 overflow-x-auto rounded-[6px] border border-[#E4E4E7] bg-white"
        >
          <table className="w-full border-collapse text-left text-[13.5px]">
            <thead className="border-b border-[#E4E4E7] bg-[#FAFAFA] text-xs font-semibold uppercase tracking-wider text-[#52525B]">
              <tr>
                {headers.map((h, idx) => (
                  <th key={idx} className="px-4 py-2.5">
                    {renderInline(h, githubBaseUrl)}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody className="divide-y divide-[#E4E4E7] text-[#27272A]">
              {rows.map((row, rIdx) => (
                <tr key={rIdx} className="hover:bg-[#FAFAFA]">
                  {headers.map((_, cIdx) => (
                    <td key={cIdx} className="px-4 py-2.5 align-top">
                      {renderInline(row[cIdx] ?? "", githubBaseUrl)}
                    </td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      );
      continue;
    }

    // Blockquote
    if (trimmed.startsWith(">")) {
      const quoteLines: string[] = [];
      while (i < lines.length && lines[i].trim().startsWith(">")) {
        quoteLines.push(lines[i].trim().replace(/^>\s?/, ""));
        i += 1;
      }
      blocks.push(
        <blockquote
          key={keyCounter++}
          className="my-5 border-l-2 border-[#D4D4D8] bg-[#FAFAFA] px-4 py-3 text-[14.5px] leading-6 text-[#3F3F46]"
        >
          {renderInline(quoteLines.join(" "), githubBaseUrl)}
        </blockquote>
      );
      continue;
    }

    // Unordered list
    if (/^[-*]\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^[-*]\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^[-*]\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ul key={keyCounter++} className="my-4 list-disc space-y-2 pl-5 text-[15px] leading-7 text-[#27272A]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, githubBaseUrl)}</li>
          ))}
        </ul>
      );
      continue;
    }

    // Ordered list
    if (/^\d+\.\s+/.test(trimmed)) {
      const items: string[] = [];
      while (i < lines.length && /^\d+\.\s+/.test(lines[i].trim())) {
        items.push(lines[i].trim().replace(/^\d+\.\s+/, ""));
        i += 1;
      }
      blocks.push(
        <ol key={keyCounter++} className="my-4 list-decimal space-y-2 pl-5 text-[15px] leading-7 text-[#27272A]">
          {items.map((item, idx) => (
            <li key={idx}>{renderInline(item, githubBaseUrl)}</li>
          ))}
        </ol>
      );
      continue;
    }

    // Paragraph
    const paraLines: string[] = [];
    while (
      i < lines.length &&
      lines[i].trim() !== "" &&
      !/^(```|~~~|#{1,4}\s|>\s?|[-*]\s+|\d+\.\s+|([-*_])\2{2,}$)/.test(lines[i].trim()) &&
      !(lines[i].trim().includes("|") && i + 1 < lines.length && isTableSeparator(lines[i + 1]))
    ) {
      paraLines.push(lines[i].trim());
      i += 1;
    }
    if (paraLines.length > 0) {
      blocks.push(
        <p key={keyCounter++} className="my-4 text-[15.5px] leading-7 text-[#27272A]">
          {renderInline(paraLines.join(" "), githubBaseUrl)}
        </p>
      );
    }
  }

  return <div className="kode-markdown">{blocks}</div>;
}

