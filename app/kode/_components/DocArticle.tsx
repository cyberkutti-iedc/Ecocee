import React from "react";
import { AlertCircle, Info, Lightbulb } from "lucide-react";
import { DOC_GROUPS, type DocTopic } from "../docs-data";
import { CodeBlock } from "./KodeHighlight";

function formatInlineCode(text: string): React.ReactNode {
  // Highlight inline CLI/kode identifiers when wrapped in backticks or common forms
  const parts = text.split(/(`[^`]+`)/g);
  return parts.map((part, idx) => {
    if (part.startsWith("`") && part.endsWith("`")) {
      return (
        <code
          key={idx}
          className="rounded-[3px] border border-[#E4E4E7] bg-[#F4F4F5] px-1.5 py-0.5 font-mono text-[13px] text-[#18181B] dark:border-[#262930] dark:bg-[#1C1F24] dark:text-[#E4E6EB]"
        >
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

export function DocArticle({ topic }: { topic: DocTopic }) {
  const groupTitle = DOC_GROUPS.find((g) => g.id === topic.group)?.title ?? "Documentation";

  return (
    <article className="space-y-10">
      {/* Breadcrumb & Header */}
      <header className="border-b border-[#E4E4E7] pb-7 dark:border-[#262930]">
        <div className="mb-3 flex items-center gap-2 font-mono text-xs text-[#71717A] dark:text-[#8B949E]">
          <span>Docs</span>
          <span>/</span>
          <span>{groupTitle}</span>
          <span>/</span>
          <span className="text-[#C2410C] dark:text-[#FB923C]">
            {String(topic.number).padStart(2, "0")}
          </span>
        </div>
        <h1 className="text-3xl font-bold tracking-tight text-[#09090B] sm:text-4xl dark:text-[#ECEEF2]">
          {topic.title}
        </h1>
        <p className="mt-3 text-[16.5px] leading-7 text-[#52525B] dark:text-[#A1A7B3]">
          {topic.description}
        </p>
      </header>

      {/* Sections */}
      <div className="space-y-12">
        {topic.sections.map((section) => (
          <section key={section.id} id={section.id} className="scroll-mt-20">
            <h2 className="group flex items-center gap-2 text-xl font-semibold tracking-tight text-[#09090B] sm:text-2xl dark:text-[#ECEEF2]">
              <a href={`#${section.id}`} className="hover:underline hover:underline-offset-4">
                {section.title}
              </a>
            </h2>

            {section.paragraphs && (
              <div className="mt-3.5 space-y-3.5 text-[15.5px] leading-7 text-[#3F3F46] dark:text-[#CBD5E1]">
                {section.paragraphs.map((p, i) => (
                  <p key={i}>{formatInlineCode(p)}</p>
                ))}
              </div>
            )}

            {section.bullets && (
              <ul className="mt-4 space-y-2.5 text-[15.5px] leading-7 text-[#3F3F46] dark:text-[#CBD5E1]">
                {section.bullets.map((b, i) => (
                  <li key={i} className="flex items-start gap-3">
                    <span
                      aria-hidden="true"
                      className="mt-[11px] h-1.5 w-1.5 shrink-0 rounded-full bg-[#C2410C] dark:bg-[#F97316]"
                    />
                    <span>{formatInlineCode(b)}</span>
                  </li>
                ))}
              </ul>
            )}

            {section.table && (
              <div className="my-5 overflow-x-auto rounded-[6px] border border-[#E4E4E7] dark:border-[#262930]">
                <table className="w-full border-collapse text-left text-sm">
                  <thead>
                    <tr className="border-b border-[#E4E4E7] bg-[#F8FAFC] dark:border-[#262930] dark:bg-[#16181C]">
                      {section.table.headers.map((header) => (
                        <th
                          key={header}
                          className="px-4 py-2.5 font-semibold text-[#18181B] dark:text-[#ECEEF2]"
                        >
                          {header}
                        </th>
                      ))}
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#E4E4E7] dark:divide-[#262930]">
                    {section.table.rows.map((row, ri) => (
                      <tr key={ri} className="bg-[#FFFFFF] dark:bg-[#111214]">
                        {row.map((cell, ci) => (
                          <td
                            key={ci}
                            className={`px-4 py-2.5 align-top ${
                              ci === 0
                                ? "font-mono text-[13px] font-medium text-[#18181B] dark:text-[#E4E6EB]"
                                : "text-[#52525B] dark:text-[#A1A7B3]"
                            }`}
                          >
                            {cell}
                          </td>
                        ))}
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}

            {section.callout && (
              <div
                className={`my-5 flex items-start gap-3 rounded-[6px] border p-4 text-sm leading-6 ${
                  section.callout.variant === "warning"
                    ? "border-[#FDBA74] bg-[#FFF7ED] text-[#7C2D12] dark:border-[#7C2D12] dark:bg-[#1C1613] dark:text-[#FED7AA]"
                    : section.callout.variant === "tip"
                    ? "border-[#BBF7D0] bg-[#F0FDF4] text-[#14532D] dark:border-[#14532D] dark:bg-[#121C16] dark:text-[#BBF7D0]"
                    : "border-[#E4E4E7] bg-[#F8FAFC] text-[#3F3F46] dark:border-[#262930] dark:bg-[#16181C] dark:text-[#CBD5E1]"
                }`}
              >
                {section.callout.variant === "warning" ? (
                  <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-[#C2410C] dark:text-[#FB923C]" />
                ) : section.callout.variant === "tip" ? (
                  <Lightbulb className="mt-0.5 h-4 w-4 shrink-0 text-[#15803D] dark:text-[#4ADE80]" />
                ) : (
                  <Info className="mt-0.5 h-4 w-4 shrink-0 text-[#52525B] dark:text-[#9CA3AF]" />
                )}
                <div>
                  <p className="font-semibold">{section.callout.title}</p>
                  <p className="mt-1 opacity-90">{section.callout.body}</p>
                </div>
              </div>
            )}

            {section.code && (
              <CodeBlock
                filename={section.code.filename}
                language={section.code.language}
                code={section.code.code}
                output={section.code.output}
                showLineNumbers={section.code.showLineNumbers}
              />
            )}

            {section.secondaryCode && (
              <CodeBlock
                filename={section.secondaryCode.filename}
                language={section.secondaryCode.language}
                code={section.secondaryCode.code}
                output={section.secondaryCode.output}
                showLineNumbers={section.secondaryCode.showLineNumbers}
              />
            )}
          </section>
        ))}
      </div>
    </article>
  );
}

