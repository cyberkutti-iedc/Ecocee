export type DocLanguage = "kode" | "bash" | "powershell" | "toml" | "text";

export interface DocCodeExample {
  filename?: string;
  language: DocLanguage;
  code: string;
  output?: string;
  showLineNumbers?: boolean;
}

export interface DocCallout {
  variant: "note" | "tip" | "warning";
  title: string;
  body: string;
}

export interface DocTable {
  headers: string[];
  rows: string[][];
}

export interface DocSection {
  id: string;
  title: string;
  paragraphs?: string[];
  bullets?: string[];
  table?: DocTable;
  callout?: DocCallout;
  code?: DocCodeExample;
  secondaryCode?: DocCodeExample;
}

export type DocGroupId =
  | "introduction"
  | "language-basics"
  | "types-and-control"
  | "abstraction-and-modules"
  | "runtime-and-tooling";

export interface DocTopic {
  number: number;
  slug: string;
  title: string;
  shortTitle: string;
  group: DocGroupId;
  description: string;
  keywords: string[];
  sections: DocSection[];
}

export interface DocGroup {
  id: DocGroupId;
  title: string;
}

export const DOC_GROUPS: DocGroup[] = [
  { id: "introduction", title: "Introduction" },
  { id: "language-basics", title: "Language Basics" },
  { id: "types-and-control", title: "Classes, Enums & Control Flow" },
  { id: "abstraction-and-modules", title: "Modules & Standard Library" },
  { id: "runtime-and-tooling", title: "Runtime & Tooling" },
];

