import fs from "node:fs";
import path from "node:path";
import type { KodeExampleItem } from "./kode-examples-types";

export * from "./kode-examples-types";

const EXAMPLE_DEFS: Omit<KodeExampleItem, "code" | "githubUrl">[] = [
  {
    id: "hello",
    file: "basics/hello.kode",
    title: "Hello World",
    category: "basics",
    summary: "The smallest Kode program: top-level execution with print.",
    runCommand: "kode run examples/basics/hello.kode",
  },
  {
    id: "tour",
    file: "basics/tour.kode",
    title: "Language Tour",
    category: "basics",
    summary:
      "The whole language in one file: values, control flow, functions, generics, interfaces, collections, optionals, and errors.",
    runCommand: "kode run examples/basics/tour.kode",
  },
  {
    id: "fib",
    file: "basics/fib.kode",
    title: "Fibonacci",
    category: "basics",
    summary: "Recursion and iterative loops with 64-bit signed integers.",
    runCommand: "kode run examples/basics/fib.kode",
  },
  {
    id: "bank",
    file: "basics/bank.kode",
    title: "Bank Ledger",
    category: "basics",
    summary: "Classes, enums with match, maps, and errors that leave state untouched.",
    runCommand: "kode run examples/basics/bank.kode",
  },
  {
    id: "report",
    file: "data/report.kode",
    title: "CSV Report",
    category: "data",
    summary: "Turn CSV text into a summary report using maps, keys, sort, and string methods.",
    runCommand: "kode run examples/data/report.kode",
  },
  {
    id: "wordcount",
    file: "data/wordcount.kode",
    title: "Word Count CLI",
    category: "data",
    summary: "Command-line utility using args(), read_file, and error handling with exit.",
    runCommand: "kode run examples/data/wordcount.kode -- README.md",
  },
  {
    id: "config",
    file: "data/config.kode",
    title: "JSON Config Loader",
    category: "data",
    summary: "JSON configuration parsing, env() overrides, error-code validation, and finally.",
    runCommand: "kode run examples/data/config.kode",
  },
  {
    id: "pipeline",
    file: "concurrency/pipeline.kode",
    title: "Channel Pipeline",
    category: "concurrency",
    summary: "Fan work out to three spawned worker tasks over Channel<T>, then collect and sort.",
    runCommand: "kode run examples/concurrency/pipeline.kode",
  },
  {
    id: "worker",
    file: "concurrency/worker.kode",
    title: "Bounded Job Queue",
    category: "concurrency",
    summary: "Bounded worker pool with retries, per-job failure reporting, and deterministic summary.",
    runCommand: "kode run examples/concurrency/worker.kode",
  },
  {
    id: "tasks",
    file: "apps/tasks.kode",
    title: "Task Store CLI",
    category: "apps",
    summary: "Persistent JSON task store supporting add, list, done, stats, and exit codes.",
    runCommand: 'kode run examples/apps/tasks.kode -- /tmp/tasks.json add "buy milk"',
  },
  {
    id: "ledger",
    file: "apps/ledger.kode",
    title: "Double-Entry Ledger",
    category: "apps",
    summary: "CSV double-entry bookkeeping with trial balance verification in cents.",
    runCommand: "kode run examples/apps/ledger.kode -- examples/data/ledger.csv",
  },
  {
    id: "scan",
    file: "apps/scan.kode",
    title: "Project Scanner",
    category: "apps",
    summary: "Directory walker using read_dir, is_file, is_dir, ignore lists, and error recovery.",
    runCommand: "kode run examples/apps/scan.kode -- src",
  },
  {
    id: "api",
    file: "web/api.kode",
    title: "JSON HTTP API",
    category: "web-db",
    summary: "HTTP/1.1 JSON API using Router, Request, Response, and serve().",
    runCommand: "kode run examples/web/api.kode -- 8080",
  },
  {
    id: "postgres",
    file: "db/postgres.kode",
    title: "PostgreSQL Client",
    category: "web-db",
    summary: "PostgreSQL client with parameterized queries, NULL handling, and caught errors (migrating to kode-pg).",
    runCommand: "kode run examples/db/postgres.kode",
  },
  {
    id: "overview",
    file: "std/overview.kode",
    title: "Standard Library Overview",
    category: "std",
    summary: "A tour of the standard library: math, strings, collections, JSON, time, and encoding.",
    runCommand: "kode run examples/std/overview.kode",
  },
];

export function loadKodeExamples(): KodeExampleItem[] {
  const baseDir = path.join(process.cwd(), "docs", "kode-examples");
  return EXAMPLE_DEFS.map((def) => {
    const fullPath = path.join(baseDir, def.file);
    let code = "";
    try {
      code = fs.readFileSync(fullPath, "utf8").trimEnd();
    } catch {
      code = `// Source file ${def.file} not found`;
    }
    return {
      ...def,
      code,
      githubUrl: `https://github.com/ecocee/Kode/blob/main/examples/${def.file}`,
    };
  });
}
