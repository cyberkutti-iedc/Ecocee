import type { DocTopic } from "./docs-types";

export const DOC_TOPICS_PART_2: DocTopic[] = [
  {
    number: 9,
    slug: "structs-and-enums",
    title: "Enums and Pattern Matching",
    shortTitle: "Enums & Matching",
    group: "types-and-control",
    description:
      "Define algebraic enums with typed payload variants, branch exhaustively with match, and narrow types using is.",
    keywords: ["enum", "match", "variants", "is", "pattern matching", "payload"],
    sections: [
      {
        id: "enums-and-match",
        title: "Enums with payload variants",
        paragraphs: [
          "Enums represent a closed set of variants. Variants can carry typed payloads, and match ensures every case is handled at compile time.",
        ],
        code: {
          filename: "status.kode",
          language: "kode",
          code: `enum Status {
    Pending
    Running(pid: int)
    Failed(reason: string)
}

fn describe(s: Status) -> string {
    match s {
        Status.Pending => return "waiting",
        Status.Running(pid) => return "pid \${pid}",
        Status.Failed(reason) => return "error: \${reason}",
    }
}

print(describe(Status.Running(pid: 4120)))`,
          output: `pid 4120`,
          showLineNumbers: true,
        },
      },
      {
        id: "is-narrowing",
        title: "Variant checking with is",
        paragraphs: [
          "Use the is operator to test and narrow a specific enum variant inline inside an if branch.",
        ],
        code: {
          filename: "narrow.kode",
          language: "kode",
          code: `s = Status.Failed(reason: "timeout")
if s is Status.Failed(msg) {
    print("failed: \${msg}")
}`,
          output: `failed: timeout`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 10,
    slug: "control-flow-and-loops",
    title: "Control Flow and Loops",
    shortTitle: "Control Flow & Loops",
    group: "types-and-control",
    description:
      "Branch with if/else and match, iterate over ranges and collections with for, and loop with while, break, and continue.",
    keywords: ["if", "else", "while", "for", "range", "break", "continue", "match"],
    sections: [
      {
        id: "conditionals",
        title: "Conditional branching",
        paragraphs: [
          "Conditions in if and else if do not require parentheses and must evaluate to a bool.",
        ],
        code: {
          filename: "branch.kode",
          language: "kode",
          code: `x = 12

if x > 0 {
    print("positive")
} else if x == 0 {
    print("zero")
} else {
    print("negative")
}`,
          output: `positive`,
          showLineNumbers: true,
        },
      },
      {
        id: "loops",
        title: "For and while loops",
        paragraphs: [
          "Use for i in start..end to iterate over a half-open range, or for i, item in list to iterate with index and element. Use while for condition-driven loops.",
        ],
        code: {
          filename: "loops.kode",
          language: "kode",
          code: `for i in 0..3 {
    print("step \${i}")
}

langs = ["Kode", "Rust"]
for idx, lang in langs {
    print("\${idx}: \${lang}")
}

n = 2
while n > 0 {
    n = n - 1
}`,
          output: `step 0
step 1
step 2
0: Kode
1: Rust`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 11,
    slug: "error-handling",
    title: "Error Handling",
    shortTitle: "Error Handling",
    group: "types-and-control",
    description:
      "Handle recoverable failures cleanly with throw and try/catch, and inspect compiler diagnostics with kode explain.",
    keywords: ["error", "try", "catch", "throw", "explain", "diagnostics", "E0"],
    sections: [
      {
        id: "try-catch-throw",
        title: "Throwing and catching errors",
        paragraphs: [
          "Kode treats errors as explicit values rather than unchecked exceptions. Functions that can fail raise an error with throw, and callers handle them with try / catch.",
        ],
        code: {
          filename: "errors.kode",
          language: "kode",
          code: `fn parse_port(raw: string) -> int {
    val = int(raw) ?? throw Error("invalid port: \${raw}")
    if val < 1 or val > 65535 {
        throw Error("port out of range: \${val}")
    }
    return val
}

try {
    p = parse_port("90000")
    print(p)
} catch err {
    print("caught: \${err.message}")
}`,
          output: `caught: port out of range: 90000`,
          showLineNumbers: true,
        },
      },
      {
        id: "stable-error-codes",
        title: "Stable compiler error codes",
        paragraphs: [
          "Every compiler error has a stable identifier (such as E0104 or E0302). Run kode explain <code> to read an offline explanation and suggested fix.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `kode explain E0302`,
          output: `E0302 — Type mismatch
Expected 'int', found 'string'.
Hint: use int(value) for explicit conversion.`,
        },
      },
    ],
  },
  {
    number: 12,
    slug: "modules-and-packages",
    title: "Modules and Packages",
    shortTitle: "Modules & Packages",
    group: "abstraction-and-modules",
    description:
      "Organize multi-file Kode projects using import, pub visibility, and the kode.toml manifest.",
    keywords: ["import", "module", "package", "pub", "kode.toml", "init"],
    sections: [
      {
        id: "project-layout",
        title: "Project manifest (kode.toml)",
        paragraphs: [
          "Initialize a new project with kode init. A project contains a kode.toml manifest at the root and source files under src/.",
        ],
        code: {
          filename: "kode.toml",
          language: "toml",
          code: `[package]
name = "billing"
version = "0.1.0"
edition = "2026"

[dependencies]`,
        },
      },
      {
        id: "imports-and-visibility",
        title: "Imports and pub visibility",
        paragraphs: [
          "Declarations are module-private by default. Prefix functions, classes, or structs with pub to export them to other modules, and load them with import.",
        ],
        code: {
          filename: "src/main.kode",
          language: "kode",
          code: `import math
import ./pricing

total = pricing.with_tax(100.0)
print(math.round(total))`,
          output: `118`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 13,
    slug: "standard-library",
    title: "Standard Library",
    shortTitle: "Standard Library",
    group: "abstraction-and-modules",
    description:
      "Built-in modules for HTTP servers, JSON parsing, filesystem I/O, math, time, and environment access.",
    keywords: ["stdlib", "http", "json", "fs", "math", "time", "env", "postgresql"],
    sections: [
      {
        id: "core-modules",
        title: "Included modules",
        paragraphs: [
          "Kode ships a focused standard library compiled directly into your binary so common backend and CLI tasks require zero third-party packages.",
        ],
        table: {
          headers: ["Module / Type", "Purpose"],
          rows: [
            ["Router / serve", "HTTP/1.1 router, Request, Response, and TLS via rustls"],
            ["json_obj / json_map", "Strict JSON encoding and decoding"],
            ["read_file / write_file", "File reading, writing, and directory traversal"],
            ["StringBuilder / bytes", "Efficient text assembly and raw byte buffers"],
            ["pg (docs/database.md)", "PostgreSQL client transitioning to official package kode-pg"],
            ["args / env / stderr", "Process arguments, environment variables, and stderr output"],
          ],
        },
      },
      {
        id: "http-server-example",
        title: "Built-in HTTP router",
        paragraphs: [
          "Kode's standard library includes Router, Request, Response, and serve() so you can expose a native JSON HTTP API without third-party dependencies.",
        ],
        code: {
          filename: "api.kode",
          language: "kode",
          code: `fn health(req: Request) -> Response {
    return Response.text("ok")
}

routes = Router()
routes.get("/health", health)

print("listening on http://localhost:8080")
serve(8080, routes)`,
          output: `listening on http://localhost:8080`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 14,
    slug: "memory-management",
    title: "Memory Management",
    shortTitle: "Memory Management",
    group: "runtime-and-tooling",
    description:
      "Understand Kode's deterministic reference counting model, value vs. reference types, and why there is no garbage collector.",
    keywords: ["memory", "arc", "reference counting", "no gc", "abi", "deterministic"],
    sections: [
      {
        id: "deterministic-arc",
        title: "Reference counting without a GC",
        paragraphs: [
          "Kode does not use a tracing garbage collector. Instead, the compiler inserts deterministic retain and release operations for heap-allocated values such as classes, strings, lists, and maps.",
          "When the last reference to an object leaves scope, its memory is reclaimed immediately. This keeps memory footprints predictable (~295 KB baseline binaries) and eliminates stop-the-world GC pauses.",
        ],
        callout: {
          variant: "note",
          title: "Runtime ABI 0006",
          body: "Memory allocation and reference-count primitives are part of Kode runtime ABI 0006, linked statically into each compiled executable.",
        },
      },
      {
        id: "value-vs-reference",
        title: "Value types vs. reference types",
        table: {
          headers: ["Kind", "Examples", "Copy behaviour"],
          rows: [
            ["Scalar / Enum", "int, float, bool, enum", "Copied by value on assignment"],
            ["Reference types", "class, [T], {string: T}, string", "Reference-counted handle shared on assignment"],
          ],
        },
      },
    ],
  },
  {
    number: 15,
    slug: "generics-and-advanced",
    title: "Generics and Advanced Features",
    shortTitle: "Generics & Concurrency",
    group: "runtime-and-tooling",
    description:
      "Write reusable generic functions and classes, coordinate concurrent tasks with spawn and channels, and review current beta limits.",
    keywords: ["generics", "concurrency", "spawn", "channel", "async", "limits", "beta"],
    sections: [
      {
        id: "generics",
        title: "Generic functions and classes",
        paragraphs: [
          "Type parameters use angle brackets <T> after a function or class name. The compiler monomorphizes generics from inferred type arguments at compile time.",
        ],
        code: {
          filename: "generics.kode",
          language: "kode",
          code: `class Box<T> {
    value: T

    fn get() -> T => self.value
}

fn first<T>(items: [T]) -> T? {
    if items.len() == 0 {
        return none
    }
    return items[0]
}

b = Box(value: 99)
print(b.get())
print(first(["a", "b"]) ?? "empty")`,
          output: `99
a`,
          showLineNumbers: true,
        },
      },
      {
        id: "concurrency",
        title: "Tasks and channels",
        paragraphs: [
          "Spawn lightweight concurrent tasks with spawn and pass typed messages safely through Channel<T> using send, recv, close, and await.",
        ],
        code: {
          filename: "channels.kode",
          language: "kode",
          code: `fn worker(out: Channel<int>) {
    send(out, 21 * 2)
}

ch: Channel<int> = channel()
t = spawn worker(ch)
print("received \${recv(ch)}")
await t
close(ch)`,
          output: `received 42`,
          showLineNumbers: true,
        },
      },
      {
        id: "beta-limits",
        title: "Known limitations (v0.3.16)",
        paragraphs: [
          "See `docs/planning/PRODUCTION_READINESS.md` in the Kode repository for the full readiness checklist.",
        ],
        bullets: [
          "No JIT or shared runtime.",
          "Reference counting with `weak` for cycles.",
          "Wrapping integer overflow (`int` is 64-bit signed).",
          "No C FFI ownership boundary.",
          "No DWARF debug info or backtraces.",
          "Self-hosted compiler emits LLVM IR for arithmetic, booleans, and function calls (SH-1); no full code generator or bootstrap.",
          "Windows is a preview target (builds run in CI).",
          "PostgreSQL ships as an official-package design (`docs/database.md`).",
        ],
      },
    ],
  },
  {
    number: 16,
    slug: "cli-and-compiler",
    title: "CLI and Compiler Reference",
    shortTitle: "CLI & Compiler",
    group: "runtime-and-tooling",
    description:
      "Complete reference for the kode CLI: running, building, type-checking, formatting, testing, diagnostics, and JSON agent output.",
    keywords: ["cli", "kode build", "kode run", "kode check", "kode fmt", "kode test", "json"],
    sections: [
      {
        id: "command-reference",
        title: "Subcommands",
        table: {
          headers: ["Command", "Description"],
          rows: [
            ["kode run <file.kode>", "Compile and execute a Kode source file"],
            ["kode build <file.kode> [-o out]", "Compile to a standalone native executable"],
            ["kode check <file.kode>", "Type-check without emitting a binary"],
            ["kode fmt [path]", "Format Kode source files deterministically"],
            ["kode test", "Discover and run unit tests in the project"],
            ["kode explain <code>", "Print detailed documentation for an error code"],
            ["kode doctor", "Verify compiler, linker, and runtime ABI"],
          ],
        },
      },
      {
        id: "json-diagnostics",
        title: "Structured JSON diagnostics",
        paragraphs: [
          "Pass --json to kode check or kode build to emit machine-readable diagnostics for editors, CI pipelines, and coding agents.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `kode check src/main.kode --json`,
          output: `{"ok":true,"version":"0.3.16","abi":"0006","diagnostics":[]}`,
        },
      },
    ],
  },
];

