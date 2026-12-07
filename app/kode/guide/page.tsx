import type { Metadata } from "next";
import Image from "next/image";
import Link from "next/link";
import { Figtree, JetBrains_Mono } from "next/font/google";
import "../kode.css";
import { Copy } from "../../_components/client";
import { Footer } from "../../_components/sections";

const sans = Figtree({ subsets: ["latin"], display: "swap" });
const mono = JetBrains_Mono({ subsets: ["latin"], display: "swap" });

const GH = "https://github.com/ecocee/Kode";
const DOC = `${GH}/blob/main/docs`;
const URL = "https://ecocee.in/kode/guide";
const TITLE = "Kode Language Guide & Docs (v0.3.11) | Ecocee";
const DESC =
  "Beginner-friendly guide to Kode: install on macOS, Linux, and Windows, learn variables, functions, classes, optionals, errors, tasks, CLI commands, and current beta limits.";

export const metadata: Metadata = {
  title: { absolute: TITLE },
  description: DESC,
  alternates: { canonical: URL },
  openGraph: {
    type: "article",
    url: URL,
    siteName: "Kode by Ecocee",
    title: TITLE,
    description: DESC,
    images: [{ url: "https://ecocee.in/og-banner.webp", width: 1200, height: 630, alt: "Kode Language Guide" }],
  },
  twitter: {
    card: "summary_large_image",
    title: TITLE,
    description: DESC,
    images: ["https://ecocee.in/og-banner.webp"],
  },
  robots: { index: true, follow: true },
};

const wrap = "mx-auto max-w-[1120px] px-5 sm:px-8 lg:px-10";
const focus =
  "focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-[#7B2FBE] dark:focus-visible:outline-[#C58BF2]";

function CodeBlock({ file, code }: { file: string; code: string }) {
  return (
    <div className="overflow-hidden rounded-[4px] border border-[#1E0A33]/15 bg-[#140A20] text-[#F4ECFC] dark:border-[#F4ECFC]/15">
      <div className="flex items-center justify-between border-b border-white/10 px-4 py-2 text-xs text-[#BBA6D4]">
        <span className={mono.className}>{file}</span>
      </div>
      <pre className={`${mono.className} overflow-x-auto p-4 text-[13.5px] leading-6 sm:p-5`}>
        <code>{code}</code>
      </pre>
    </div>
  );
}

const TUTORIAL_SECTIONS = [
  {
    id: "variables",
    title: "Variables and types",
    file: "types.kode",
    code: `n: int = 42              # explicit type
f = 3.5                  # inferred float
name: string = "Asha"     # explicit
ok = true                # inferred bool
xs: [int] = []           # empty list needs a type`,
    bullets: [
      "int is 64-bit signed; float is 64-bit; bool; string; bytes.",
      "Collections: [T] for lists, {string: T} for maps. Maps always have string keys.",
      "Optionals: T? (for example int?, string?) with none, ??, ?. and !.",
      "A type is written once, after the name, separated by :. Named arguments use name: value at call sites.",
      "Numbers never convert on their own: use int(x) or float(x).",
    ],
  },
  {
    id: "functions",
    title: "Functions and closures",
    file: "functions.kode",
    code: `fn add(a: int, b: int = 0) -> int {
    return a + b
}

fn double(n: int) -> int => n * 2      # expression body

fn greet(name: string) -> string => "hi \${name}"

# call
print(add(2, 3))
print(double(21))`,
    bullets: [
      "Parameters need types; return type follows ->.",
      "Default values: b: int = 0. Named arguments at the call site: User(name: \"Asha\").",
      "Expression body with => for one-line functions.",
      "Functions are values: f = double and f(21). Closures: |x: int| x + 10 (parameters need types).",
    ],
  },
  {
    id: "control-flow",
    title: "Control flow",
    file: "control.kode",
    code: `if x > 0 {
    print("positive")
} else if x == 0 {
    print("zero")
} else {
    print("negative")
}

while i < 10 {
    i = i + 1
}

for i in 0..10 {
    print(i)
}

for i, x in xs {
    print(i, x)
}

match color {
    Color.Red => print("red")
    Color.Green => print("green")
    _ => print("other")
}`,
    bullets: [
      "if, while, for, match. Ranges use .. (exclusive) and ..= (inclusive).",
      "match must cover every case or end with _ =>.",
      "Blocks nest at most 128 levels. break leaves the nearest loop; continue jumps to the next round.",
    ],
  },
  {
    id: "classes",
    title: "Classes and interfaces",
    file: "classes.kode",
    code: `class User {
    name: string
    tags: [string] = []

    fn greet() -> string => "hi \${name}"
}

u = User(name: "Asha")
print(u.greet())

interface Greeter {
    fn greet() -> string
}`,
    bullets: [
      "Classes are reference types: v = u is the same object.",
      "No inheritance: compose or implement an interface (implements).",
      "Fields can have defaults; constructors use named arguments.",
    ],
  },
  {
    id: "enums",
    title: "Enums and optionals",
    file: "enums.kode",
    code: `enum Color { Red, Green, Blue }

c = Color.Green
print(c)                       # Color.Green

score: int? = none
score = 5
print(score ?? 0)              # default
if score != none {
    print(score + 1)           # narrowed to int
}`,
    bullets: [
      "Enums can carry payloads and support is narrowing.",
      "Optionals use T? with none, default fallback ??, optional chaining ?., and !.",
    ],
  },
  {
    id: "errors",
    title: "Errors",
    file: "errors.kode",
    code: `throw "boom"
throw Error(message: "missing", code: 404)

try {
    might_fail()
} catch e {
    print(e.message, e.code)
} finally {
    print("always")
}

v = might_fail() catch e { -1 }   # handle one expression`,
    bullets: [
      "throw values or structured Error(message: ..., code: ...).",
      "Handle blocks with try / catch / finally or single expressions with expr catch e { ... }.",
    ],
  },
  {
    id: "tasks",
    title: "Tasks and channels",
    file: "tasks.kode",
    code: `jobs: Channel<int> = channel()

fn produce(out: Channel<int>) {
    for i in 0..3 { send(out, i) }
}

t = spawn produce(jobs)
print(recv(jobs), recv(jobs), recv(jobs))
await t
close(jobs)`,
    bullets: [
      "send queues without blocking, recv waits, and close is idempotent.",
      "Tasks share reference-counted values with atomic counts.",
    ],
  },
  {
    id: "more",
    title: "Constants, pub, helpers, and packages",
    file: "more.kode",
    code: `const PI = 3.14159
pub fn area(r: float) -> float => PI * r * r

assert(total == 15)
print(len(name), numbers.len())
scores.keys()          # a new [string]
numbers.map(|x: int| x * 2)
numbers.filter(|x: int| x % 2 == 1)
numbers[1..]           # slice (copy)

import "lib/util"
import "utils/strings" as u`,
    bullets: [
      "A program's entry point is its top-level code, not fn main().",
      "Pass program args after --: kode run app.kode -- a b (then args() is [\"a\", \"b\"]).",
      "kode init, kode add, and kode install manage kode.toml path dependencies.",
    ],
  },
];

const CLI_COMMANDS = [
  ["kode run file.kode", "Compile and run."],
  ["kode check file.kode", "Type check only; --format=json for editors."],
  ["kode build file.kode", "One standalone native binary."],
  ["kode test", "Run test blocks."],
  ["kode fmt file.kode", "Format source code."],
  ["kode explain E0220", "What an error code means."],
  ["kode doctor", "Version, target, linker, and runtime ABI."],
  ["kode lsp", "Language server on stdio."],
];

const LIMITATIONS = [
  "Windows builds are a preview: they build in CI but have not been verified by hand on a Windows machine.",
  "Self-hosting is a front end only: the lexer, parser, checker and MIR are ported to Kode, but there is no code generator, so Stage 1 cannot build Stage 2.",
  "One integer type: int is 64-bit signed. No u8, i32 and no checked arithmetic; arithmetic wraps.",
  "Cycles leak: reference counting cannot reclaim a cycle. weak is designed but not implemented.",
  "No debug information: no DWARF, no backtrace decoder.",
  "No C FFI: there is no extern fn.",
  "No package registry: dependencies are paths only.",
  "Generic constraints and explicit type arguments are not implemented.",
  "TLS servers are thread-per-connection with a practical ceiling around 1,024 connections.",
  "Binary size on Windows is larger than on macOS/Linux because builds are fully static.",
];

const GITHUB_DOCS = [
  ["Documentation map", `${DOC}/README.md`],
  ["Language specification (13 chapters)", `${GH}/tree/main/docs/spec`],
  ["One-page cheat sheet", `${DOC}/cheatsheet.md`],
  ["Examples", `${GH}/tree/main/examples`],
  ["Error index (96 codes)", `${DOC}/errors/index.md`],
  ["Architecture decisions (ADRs)", `${GH}/tree/main/docs/adr`],
  ["Status and measured baseline", `${DOC}/STATUS.md`],
  ["Install guide", `${DOC}/install.md`],
  ["Platforms", `${DOC}/platforms.md`],
  ["Windows notes", `${DOC}/windows.md`],
];

export default function KodeGuidePage() {
  return (
    <main className={`${sans.className} kode min-h-screen bg-white text-[#1E0A33] antialiased dark:bg-[#12081F] dark:text-[#F4ECFC]`}>
      {/* Shared Top Navbar */}
      <header className="sticky top-0 z-40 border-b border-[#1E0A33]/10 bg-white/95 backdrop-blur-sm dark:border-[#F4ECFC]/10 dark:bg-[#12081F]/95">
        <div className={`${wrap} flex h-16 items-center justify-between gap-6`}>
          <div className="flex items-center gap-6">
            <Link href="/kode" className={`flex items-center gap-2.5 ${focus}`}>
              <Image src="/kode/logo.png" alt="Kode" width={28} height={28} className="h-7 w-7 object-contain" />
              <span className="text-[19px] font-semibold tracking-tight">Kode</span>
            </Link>
            <nav aria-label="Guide navigation" className="hidden items-center gap-6 text-[14.5px] sm:flex">
              <Link href="/kode" className="text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white">
                Home
              </Link>
              <a href="#install" className="text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white">
                Install
              </a>
              <a href="#tutorial" className="text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white">
                Tutorial
              </a>
              <a href="#cli" className="text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white">
                CLI
              </a>
              <a href="#limits" className="text-[#5B4378] hover:text-[#1E0A33] dark:text-[#BBA6D4] dark:hover:text-white">
                Limits
              </a>
            </nav>
          </div>
          <a
            href={GH}
            target="_blank"
            rel="noopener noreferrer"
            className="rounded-[3px] bg-[#1E0A33] px-4 py-2 text-[13.5px] font-medium text-white transition-colors hover:bg-[#3A1C66] dark:bg-[#F4ECFC] dark:text-[#12081F]"
          >
            GitHub ↗
          </a>
        </div>
      </header>

      {/* Page Intro */}
      <section className="border-b border-[#1E0A33]/10 py-14 dark:border-[#F4ECFC]/10 lg:py-20">
        <div className={wrap}>
          <span className={`${mono.className} text-xs font-semibold uppercase tracking-wider text-[#7B2FBE] dark:text-[#F5A623]`}>
            Kode v0.3.11 (Beta) · ABI 0006
          </span>
          <h1 className="mt-3 text-[clamp(2.25rem,4.5vw,3.5rem)] font-medium leading-[1.08] tracking-[-0.03em]">
            Kode Language Guide &amp; Docs
          </h1>
          <p className="mt-4 max-w-2xl text-lg leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
            Learn how to install Kode, write your first program, use the CLI, and understand the current beta boundaries.
          </p>
        </div>
      </section>

      {/* Install & Check it worked */}
      <section id="install" className="scroll-mt-20 border-b border-[#1E0A33]/10 bg-[#F9F6FC] py-14 dark:border-[#F4ECFC]/10 dark:bg-[#160A24]">
        <div className={wrap}>
          <h2 className="text-2xl font-medium tracking-tight">Install and check it worked</h2>
          <p className="mt-2 max-w-2xl text-sm text-[#5B4378] dark:text-[#BBA6D4]">
            One-line installers verify downloads with <code className="font-mono">SHA256SUMS.txt</code>. For Windows users who prefer a window, use{" "}
            <a href={`${GH}/releases/latest/download/Kode-Setup.exe`} className="underline underline-offset-4">
              Kode-Setup.exe
            </a>
            .
          </p>
          <div className="mt-6 grid gap-3 lg:grid-cols-2">
            <div>
              <p className={`${mono.className} mb-2 text-xs text-[#5B4378] dark:text-[#BBA6D4]`}>macOS / Linux</p>
              <Copy text="curl -fsSL https://raw.githubusercontent.com/ecocee/Kode/main/setup.sh | sh" />
            </div>
            <div>
              <p className={`${mono.className} mb-2 text-xs text-[#5B4378] dark:text-[#BBA6D4]`}>Windows (PowerShell preview)</p>
              <Copy text="irm https://raw.githubusercontent.com/ecocee/Kode/main/setup.ps1 | iex" />
            </div>
          </div>
          <div className="mt-4 grid gap-3 lg:grid-cols-2">
            <Copy text="kode doctor" />
            <Copy text="kode run hello.kode" />
          </div>
        </div>
      </section>

      {/* Language Tutorial */}
      <section id="tutorial" className="scroll-mt-20 border-b border-[#1E0A33]/10 py-14 dark:border-[#F4ECFC]/10 lg:py-20">
        <div className={`${wrap} space-y-14`}>
          <div>
            <h2 className="text-2xl font-medium tracking-tight">Language tutorial</h2>
            <p className="mt-2 text-sm text-[#5B4378] dark:text-[#BBA6D4]">
              Every example below runs directly with <code className="font-mono">kode run file.kode</code>.
            </p>
          </div>

          {TUTORIAL_SECTIONS.map((sec) => (
            <div key={sec.id} id={sec.id} className="grid gap-6 border-t border-[#1E0A33]/10 pt-10 dark:border-[#F4ECFC]/10 lg:grid-cols-[0.9fr_1.1fr]">
              <div>
                <h3 className="text-xl font-semibold tracking-tight">{sec.title}</h3>
                <ul className="mt-4 space-y-2 text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
                  {sec.bullets.map((b) => (
                    <li key={b} className="flex gap-2">
                      <span aria-hidden="true" className="text-[#7B2FBE] dark:text-[#F5A623]">•</span>
                      <span>{b}</span>
                    </li>
                  ))}
                </ul>
              </div>
              <CodeBlock file={sec.file} code={sec.code} />
            </div>
          ))}
        </div>
      </section>

      {/* Command Line Reference */}
      <section id="cli" className="scroll-mt-20 border-b border-[#1E0A33]/10 bg-[#F9F6FC] py-14 dark:border-[#F4ECFC]/10 dark:bg-[#160A24]">
        <div className={wrap}>
          <h2 className="text-2xl font-medium tracking-tight">Command line</h2>
          <div className="mt-6 divide-y divide-[#1E0A33]/10 border border-[#1E0A33]/10 bg-white dark:divide-[#F4ECFC]/10 dark:border-[#F4ECFC]/10 dark:bg-[#1B0B2E]">
            {CLI_COMMANDS.map(([cmd, desc]) => (
              <div key={cmd} className="flex flex-col justify-between gap-1 px-5 py-3.5 sm:flex-row sm:items-center">
                <code className={`${mono.className} text-sm font-semibold text-[#7B2FBE] dark:text-[#F5A623]`}>{cmd}</code>
                <span className="text-sm text-[#5B4378] dark:text-[#BBA6D4]">{desc}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Beta Status & Limitations */}
      <section id="limits" className="scroll-mt-20 border-b border-[#1E0A33]/10 py-14 dark:border-[#F4ECFC]/10 lg:py-20">
        <div className={wrap}>
          <h2 className="text-2xl font-medium tracking-tight">Beta status and limitations</h2>
          <p className="mt-2 max-w-2xl text-sm leading-relaxed text-[#5B4378] dark:text-[#BBA6D4]">
            Kode is beta software. These limits are deliberate boundaries of v0.3.11, and most are covered by tests.
          </p>
          <ul className="mt-6 grid gap-3 sm:grid-cols-2">
            {LIMITATIONS.map((item) => (
              <li key={item} className="border border-[#1E0A33]/10 p-4 text-sm leading-relaxed text-[#5B4378] dark:border-[#F4ECFC]/10 dark:text-[#BBA6D4]">
                {item}
              </li>
            ))}
          </ul>

          <h3 className="mt-12 text-lg font-semibold tracking-tight">Documentation on GitHub</h3>
          <div className="mt-4 grid gap-2 sm:grid-cols-2 lg:grid-cols-3">
            {GITHUB_DOCS.map(([label, href]) => (
              <a
                key={label}
                href={href}
                target="_blank"
                rel="noopener noreferrer"
                className="flex items-center justify-between border border-[#1E0A33]/10 px-4 py-3 text-sm font-medium transition-colors hover:border-[#7B2FBE] dark:border-[#F4ECFC]/10"
              >
                <span>{label}</span>
                <span aria-hidden="true" className="text-xs opacity-60">↗</span>
              </a>
            ))}
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}

