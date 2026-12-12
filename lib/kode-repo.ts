import fs from "node:fs";
import path from "node:path";
import statusJson from "@/content/kode-status.json";
import type {
  BenchmarkDetailGroup,
  BenchmarkMedianRow,
  KodeBenchmarksData,
  KodeDocFile,
  KodeErrorEntry,
  KodeStatusSnapshot,
} from "./kode-repo-types";

export * from "./kode-repo-types";

const DOCS_DIR = path.join(process.cwd(), "docs", "kode-docs");
const BENCHMARKS_FILE = path.join(process.cwd(), "content", "kode-benchmarks.md");

export function getKodeStatus(): KodeStatusSnapshot {
  return statusJson as KodeStatusSnapshot;
}

export function getKodeVersion(): string {
  return getKodeStatus().facts.Version || "0.3.12";
}

export function getKodeStatusMarkdown(): string {
  return fs.readFileSync(path.join(DOCS_DIR, "STATUS.md"), "utf8");
}

export function getKodeBenchmarks(): KodeBenchmarksData {
  const raw = fs.readFileSync(BENCHMARKS_FILE, "utf8");
  const lines = raw.split("\n");

  const environment: { key: string; value: string }[] = [];
  const provenance: string[] = [];
  const medianRows: BenchmarkMedianRow[] = [];
  const unoptimizedRows: KodeBenchmarksData["unoptimizedRows"] = [];
  const details: BenchmarkDetailGroup[] = [];

  let section: "env" | "prov" | "median" | "unopt" | "detail" | "other" = "env";
  let currentDetail: BenchmarkDetailGroup | null = null;

  for (const line of lines) {
    const trimmed = line.trim();
    if (trimmed.startsWith("## Provenance")) {
      section = "prov";
      continue;
    }
    if (trimmed.startsWith("## Median wall clock")) {
      section = "median";
      continue;
    }
    if (trimmed.startsWith("## Unoptimized recursion")) {
      section = "unopt";
      continue;
    }
    if (trimmed.startsWith("## Full statistics")) {
      section = "detail";
      continue;
    }

    if (section === "env" && trimmed.startsWith("- ")) {
      const idx = trimmed.indexOf(":");
      if (idx > 2) {
        environment.push({
          key: trimmed.slice(2, idx).trim(),
          value: trimmed.slice(idx + 1).trim(),
        });
      }
    } else if (section === "prov" && trimmed.startsWith("- ")) {
      provenance.push(trimmed.slice(2).trim());
    } else if (section === "median" && trimmed.startsWith("|")) {
      const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 7 && cols[0] !== "program" && !cols[0].startsWith("---")) {
        medianRows.push({
          program: cols[0],
          kodeMs: Number(cols[1]),
          cMs: Number(cols[2]),
          goMs: Number(cols[3]),
          nodeMs: Number(cols[4]),
          pythonMs: Number(cols[5]),
          kodeVsC: cols[6],
        });
      }
    } else if (section === "unopt" && trimmed.startsWith("|")) {
      const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 4 && cols[0] !== "build" && !cols[0].startsWith("---")) {
        unoptimizedRows.push({
          build: cols[0],
          medianMs: cols[1],
          peakRss: cols[2],
          vsOptNone: cols[3],
        });
      }
    } else if (section === "detail") {
      if (trimmed.startsWith("### ")) {
        const prog = trimmed.replace("### ", "").replace(/`/g, "").trim();
        currentDetail = { program: prog, rows: [] };
        details.push(currentDetail);
      } else if (currentDetail && trimmed.startsWith("|")) {
        const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
        if (cols.length >= 6 && cols[0] !== "runtime" && !cols[0].startsWith("---")) {
          currentDetail.rows.push({
            runtime: cols[0],
            medianMs: cols[1],
            minMs: cols[2],
            maxMs: cols[3],
            stdDevMs: cols[4],
            peakRss: cols[5],
          });
        }
      }
    }
  }

  return {
    environment,
    provenance,
    medianRows,
    unoptimizedRows,
    details,
    rawMarkdown: raw,
  };
}

export function getKodeErrors(): KodeErrorEntry[] {
  const raw = fs.readFileSync(
    path.join(DOCS_DIR, "reference", "errors", "index.md"),
    "utf8"
  );
  const entries: KodeErrorEntry[] = [];
  let currentCategory = "General";

  for (const line of raw.split("\n")) {
    const trimmed = line.trim();
    if (trimmed.startsWith("## ")) {
      currentCategory = trimmed.replace("## ", "").trim();
      continue;
    }
    if (trimmed.startsWith("| E")) {
      const cols = trimmed.split("|").map((c) => c.trim()).filter(Boolean);
      if (cols.length >= 2) {
        entries.push({
          code: cols[0],
          category: currentCategory,
          meaning: cols[1],
        });
      }
    }
  }
  return entries;
}

export function getKodeErrorByCode(code: string): KodeErrorEntry | undefined {
  const normalized = code.toUpperCase();
  return getKodeErrors().find((e) => e.code.toUpperCase() === normalized);
}

function readMarkdownDir(subDir: string, exclude: string[] = []): KodeDocFile[] {
  const dirPath = path.join(DOCS_DIR, subDir);
  const files = fs
    .readdirSync(dirPath)
    .filter((f) => f.endsWith(".md") && !exclude.includes(f))
    .sort();

  return files.map((filename) => {
    const content = fs.readFileSync(path.join(dirPath, filename), "utf8");
    const firstHeading = content
      .split("\n")
      .find((l) => l.startsWith("# "));
    const title = firstHeading
      ? firstHeading.replace(/^#\s+/, "").trim()
      : filename.replace(/\.md$/, "");
    const slug = filename.replace(/\.md$/, "");
    const idMatch = slug.match(/^(\d+)/);
    return {
      slug,
      id: idMatch ? idMatch[1] : slug,
      title,
      content,
      filename,
    };
  });
}

export function getKodeSpecChapters(): KodeDocFile[] {
  return readMarkdownDir(path.join("reference", "spec"));
}

export function getKodeSpecChapter(slug: string): KodeDocFile | undefined {
  return getKodeSpecChapters().find((c) => c.slug === slug);
}

export function getKodeAdrs(): KodeDocFile[] {
  return readMarkdownDir("adr", ["README.md"]);
}

export function getKodeAdrBySlug(slug: string): KodeDocFile | undefined {
  return getKodeAdrs().find((a) => a.slug === slug);
}

