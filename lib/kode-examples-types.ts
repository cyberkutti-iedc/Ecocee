export type ExampleCategory =
  | "all"
  | "basics"
  | "data"
  | "concurrency"
  | "apps"
  | "web-db"
  | "std";

export interface KodeExampleItem {
  id: string;
  file: string;
  title: string;
  category: Exclude<ExampleCategory, "all">;
  summary: string;
  runCommand: string;
  code: string;
  githubUrl: string;
}

export const EXAMPLE_CATEGORIES: { id: ExampleCategory; label: string }[] = [
  { id: "all", label: "All" },
  { id: "basics", label: "Basics" },
  { id: "data", label: "Data" },
  { id: "concurrency", label: "Concurrency" },
  { id: "apps", label: "Applications" },
  { id: "web-db", label: "Web & DB" },
  { id: "std", label: "Standard Library" },
];

