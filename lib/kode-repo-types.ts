export interface KodeStatusSnapshot {
  generated_by: string;
  source_of_truth: string[];
  facts: Record<string, string>;
  implemented: {
    area: string;
    detail: string;
    evidence: string;
  }[];
  limits: string[];
  platforms: {
    os: string;
    architecture: string;
    status: string;
  }[];
  links: Record<string, string>;
}

export interface BenchmarkMedianRow {
  program: string;
  kodeMs: number;
  cMs: number;
  goMs: number;
  nodeMs: number;
  pythonMs: number;
  kodeVsC: string;
}

export interface BenchmarkDetailRow {
  runtime: string;
  medianMs: string;
  minMs: string;
  maxMs: string;
  stdDevMs: string;
  peakRss: string;
}

export interface BenchmarkDetailGroup {
  program: string;
  rows: BenchmarkDetailRow[];
}

export interface KodeBenchmarksData {
  environment: { key: string; value: string }[];
  provenance: string[];
  medianRows: BenchmarkMedianRow[];
  unoptimizedRows: {
    build: string;
    medianMs: string;
    peakRss: string;
    vsOptNone: string;
  }[];
  details: BenchmarkDetailGroup[];
  rawMarkdown: string;
}

export interface KodeErrorEntry {
  code: string;
  category: string;
  meaning: string;
}

export interface KodeDocFile {
  slug: string;
  id: string;
  title: string;
  content: string;
  filename: string;
}

