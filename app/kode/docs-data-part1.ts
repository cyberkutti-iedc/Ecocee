import type { DocTopic } from "./docs-types";

export const DOC_TOPICS_PART_1: DocTopic[] = [
  {
    number: 1,
    slug: "getting-started",
    title: "Getting Started",
    shortTitle: "Getting Started",
    group: "introduction",
    description:
      "An overview of Kode: a statically typed, ahead-of-time compiled programming language by Ecocee that produces single native binaries with no runtime or garbage collector.",
    keywords: ["overview", "intro", "binary", "native", "abi", "beta", "ecocee"],
    sections: [
      {
        id: "what-is-kode",
        title: "What is Kode?",
        paragraphs: [
          "Kode is a statically typed, ahead-of-time compiled programming language developed by Ecocee. You write source files ending in .kode and compile them into a single native executable with no external runtime and no garbage collector.",
          "The compiler checks types before any code runs, compiles through LLVM to native machine code, and uses deterministic reference counting for memory management. Every compiler diagnostic carries a stable error code that you can inspect offline with kode explain.",
        ],
        table: {
          headers: ["Property", "Specification"],
          rows: [
            ["Current release", "v0.3.18 (Beta)"],
            ["Runtime ABI", "0006 (57 exported extern \"C\" functions)"],
            ["Memory model", "Deterministic reference counting (no GC)"],
            ["Compilation target", "Native executable via LLVM (< 1 MB stripped)"],
            ["License", "Apache-2.0"],
          ],
        },
      },
      {
        id: "why-kode",
        title: "Design goals",
        bullets: [
          "One file in, one native binary out: ship a single ~295 KB executable with zero runtime dependencies.",
          "Readable, familiar syntax: if you know Go, Swift, Kotlin, or TypeScript, Kode's type annotations, classes, and optionals will feel immediate.",
          "Predictable latency: reference counting frees memory deterministically with no stop-the-world GC pauses.",
          "Agent-friendly diagnostics: structured --json compiler diagnostics and stable E0xxx error codes.",
        ],
        code: {
          filename: "main.kode",
          language: "kode",
          code: `fn greet(name: string) -> string {
    return "Hello, \${name}!"
}

print(greet("Ecocee"))`,
          output: `Hello, Ecocee!`,
          showLineNumbers: true,
        },
      },
      {
        id: "new-in-0312",
        title: "New in v0.3.12",
        paragraphs: [
          "Kode v0.3.12 strengthens compiler verification, sanitizer tooling, and repository documentation while keeping Runtime ABI 0006 (57 exported extern \"C\" functions) and < 1 MB stripped native binaries unchanged.",
        ],
        bullets: [
          "MIR ownership verifier: cross-block dataflow verification and ABI contract test.",
          "Sanitizer support: ASan, UBSan, and TSan via `KODE_SANITIZE` and `scripts/sanitize.sh`.",
          "PostgreSQL support moved to the official-package design (`docs/database.md`).",
          "Documentation restructured into `guides/`, `reference/`, `architecture/`, `audits/`, `planning/`, and `operations/`.",
        ],
      },
      {
        id: "new-in-0313",
        title: "New in v0.3.13",
        paragraphs: [
          "Kode v0.3.13 adds UTF-8-safe string and encoding helpers and fixes several runtime crashes, while keeping Runtime ABI 0006 (57 exported extern \"C\" functions) and < 1 MB stripped native binaries unchanged.",
        ],
        bullets: [
          "Encoding decoders: `std/encoding` gains `base64_decode`, `base64_index`, and `url_decode`. Decoded bytes are checked as UTF-8, so invalid sequences are a catchable error.",
          "String helpers count characters, not bytes: `reverse`, `capitalize`, `left`, `right`, `substring`, `truncate`, and `truncate_with` now handle multibyte UTF-8 text.",
          "`s.repeat(n)` and `bytes(n)` report a runtime error instead of aborting on overflow or allocation failure.",
          "`hex_value` and `base64_index` reject an empty argument with a catchable error.",
          "Non-UTF-8 program arguments no longer crash: `kode check` exits 2 with a usage error, and invalid bytes in `args()` become U+FFFD.",
          "Documentation examples compile again; two rejected examples were corrected.",
          "Standard-library test outputs end with a newline, so `cargo test` and `scripts/test-std.sh` agree.",
        ],
      },
      {
        id: "beta-status",
        title: "Beta status and platform support",
        paragraphs: [
          "Kode v0.3.18 is in active beta. The language, standard library, and CLI tooling are supported on macOS arm64, Linux (x86-64, aarch64, .deb, musl static), and Windows x86-64; wasm32-wasi builds are available in preview, while macOS Intel can be built from source.",
        ],
        callout: {
          variant: "note",
          title: "Pre-1.0 stability",
          body: "Language features, standard library APIs, and runtime ABI 0006 may evolve before 1.0. Pin your toolchain version in CI and verify releases against SHA256SUMS.txt.",
        },
      },
    ],
  },
  {
    number: 2,
    slug: "installation",
    title: "Installation",
    shortTitle: "Installation",
    group: "introduction",
    description:
      "Install Kode on macOS, Linux, and Windows (preview), verify your toolchain with kode doctor, or build from source.",
    keywords: ["install", "setup.sh", "setup.ps1", "Kode-Setup.exe", "deb", "doctor", "clang", "llvm"],
    sections: [
      {
        id: "macos-linux",
        title: "macOS and Linux",
        paragraphs: [
          "The setup.sh script installs the Kode compiler, configures your PATH, and checks that a C linker (clang or gcc) is available on your system.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `curl -fsSL https://kode.ecocee.in/setup.sh | sh`,
          output: `Downloading kode-v0.3.18...
Installed kode to ~/.local/bin/kode
Run 'kode doctor' to verify your toolchain.`,
        },
        bullets: [
          "macOS arm64 (Apple Silicon): prebuilt tarball verified and tested.",
          "Linux x86-64: prebuilt tarball and .deb package available on GitHub Releases.",
          "Compiler-only install (without linker setup): use install.sh from the repository.",
        ],
      },
      {
        id: "windows",
        title: "Windows (Preview)",
        paragraphs: [
          "On Windows x86-64, you can install Kode using the PowerShell one-liner (setup.ps1) or the graphical installer Kode-Setup.exe from GitHub Releases. Both install the compiler alongside LLVM clang and MinGW-w64 gcc via winget and set KODE_CLANG and KODE_CC.",
        ],
        code: {
          filename: "PowerShell",
          language: "powershell",
          code: `irm https://kode.ecocee.in/setup.ps1 | iex`,
          output: `Installing Kode v0.3.18...
Configured KODE_CLANG and KODE_CC
Run 'kode doctor' to verify your environment.`,
        },
        callout: {
          variant: "warning",
          title: "Windows preview status",
          body: "Windows x86-64 builds are built in CI and are currently in preview. Report any linker or path issues on GitHub Issues.",
        },
      },
      {
        id: "verify-installation",
        title: "Verify with kode doctor",
        paragraphs: [
          "After installing, run kode --version and kode doctor to confirm that the compiler binary and native linker are ready.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `kode --version
kode doctor`,
          output: `kode 0.3.18 (abi 0006)
[ok] kode compiler: ~/.local/bin/kode
[ok] linker: clang 17.0.0
[ok] runtime abi: 0006`,
        },
      },
      {
        id: "uninstall",
        title: "Uninstalling Kode",
        paragraphs: [
          "To remove the Kode compiler binary and the installer PATH entry on macOS or Linux, run install.sh with --uninstall (or sudo apt remove kode if installed via .deb). On Windows, run install.ps1 -Uninstall or remove Kode from Windows Settings if installed with Kode-Setup.exe.",
        ],
        code: {
          filename: "Terminal / PowerShell",
          language: "bash",
          code: `# macOS / Linux
curl -fsSL https://kode.ecocee.in/install.sh | sh -s -- --uninstall

# Windows (PowerShell)
& ([scriptblock]::Create((irm https://kode.ecocee.in/install.ps1))) -Uninstall`,
        },
      },
      {
        id: "build-from-source",
        title: "Building from source",
        paragraphs: [
          "For Linux arm64, macOS Intel, or contributor builds, clone the repository and compile with Rust 1.91+ and clang 15+.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `git clone https://github.com/ecocee/Kode.git
cd Kode
cargo build --release`,
        },
      },
      {
        id: "vscode-extension",
        title: "VS Code extension",
        paragraphs: [
          "Install the official Kode extension (`ECOCEE.kode`) from the Visual Studio Marketplace for `.kode` syntax highlighting and editor support.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `code --install-extension ECOCEE.kode`,
        },
      },
    ],
  },
  {
    number: 3,
    slug: "hello-world",
    title: "Hello World",
    shortTitle: "Hello World",
    group: "introduction",
    description:
      "Write your first Kode program, run it directly with kode run, and compile it to a standalone native binary with kode build.",
    keywords: ["hello world", "kode run", "kode build", "first program", "binary"],
    sections: [
      {
        id: "first-program",
        title: "Write hello.kode",
        paragraphs: [
          "Create a file named hello.kode. Top-level statements execute in order, so you do not need a boilerplate main function for small scripts or quick experiments.",
        ],
        code: {
          filename: "hello.kode",
          language: "kode",
          code: `print("hello, world")`,
          output: `hello, world`,
          showLineNumbers: true,
        },
      },
      {
        id: "run-and-build",
        title: "Run vs. build",
        paragraphs: [
          "Use kode run to compile and execute in one step during development. Use kode build to produce a standalone native executable that you can copy and run anywhere on the same target OS and architecture.",
        ],
        code: {
          filename: "Terminal",
          language: "bash",
          code: `kode run hello.kode
kode build hello.kode -o hello
./hello`,
          output: `hello, world
Built hello (295 KB)
hello, world`,
        },
      },
      {
        id: "structured-entry",
        title: "Adding structure",
        paragraphs: [
          "As your program grows, organize logic into typed functions and call them from the top level or a dedicated entry point.",
        ],
        code: {
          filename: "welcome.kode",
          language: "kode",
          code: `fn format_banner(project: string, version: string) -> string {
    return "\${project} v\${version} ready"
}

message = format_banner("Kode", "0.3.18")
print(message)`,
          output: `Kode v0.3.18 ready`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 4,
    slug: "language-syntax",
    title: "Language Syntax",
    shortTitle: "Language Syntax",
    group: "language-basics",
    description:
      "Core lexical rules of Kode: comments, identifiers, blocks, string interpolation, and expression-bodied functions.",
    keywords: ["syntax", "comments", "blocks", "interpolation", "identifiers", "semicolons"],
    sections: [
      {
        id: "lexical-rules",
        title: "Comments and statements",
        paragraphs: [
          "Kode uses # for single-line comments. Statements are separated by newlines; semicolons are optional and rarely needed.",
          "Code blocks use curly braces { ... } and are not whitespace-sensitive, so you can format multi-line expressions cleanly.",
        ],
        code: {
          filename: "syntax.kode",
          language: "kode",
          code: `# Single-line comment
name = "Asha"
count: int = 3

if count > 0 {
    print("active")
}`,
          output: `active`,
          showLineNumbers: true,
        },
      },
      {
        id: "string-interpolation",
        title: "String interpolation",
        paragraphs: [
          "Double-quoted strings support inline expression interpolation using \${expr}. Any expression that converts to a string can appear inside \${...}.",
        ],
        code: {
          filename: "strings.kode",
          language: "kode",
          code: `user = "Asha"
items = 4
total = items * 12.5

print("\${user} ordered \${items} items (\$\${total})")`,
          output: `Asha ordered 4 items ($50)`,
          showLineNumbers: true,
        },
      },
      {
        id: "expression-bodies",
        title: "Single-expression syntax",
        paragraphs: [
          "Functions and methods that evaluate a single expression can use the => arrow instead of a block and return statement.",
        ],
        code: {
          filename: "arrow.kode",
          language: "kode",
          code: `fn square(n: int) -> int => n * n
fn is_even(n: int) -> bool => n % 2 == 0

print(square(7))
print(is_even(7))`,
          output: `49
false`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 5,
    slug: "variables-and-data-types",
    title: "Variables and Data Types",
    shortTitle: "Variables & Data Types",
    group: "language-basics",
    description:
      "Primitive types, type inference, collections ([T] and {string: T}), optionals (T?), and explicit numeric conversions in Kode.",
    keywords: ["int", "float", "bool", "string", "bytes", "list", "map", "optional", "inference"],
    sections: [
      {
        id: "primitives",
        title: "Primitive types and inference",
        paragraphs: [
          "Kode infers types from initializers when unambiguous. To declare an explicit type, place a colon and the type name after the variable name.",
        ],
        table: {
          headers: ["Type", "Description", "Example"],
          rows: [
            ["int", "64-bit signed integer", "n: int = 42"],
            ["float", "64-bit IEEE-754 floating point", "f: float = 3.5"],
            ["bool", "Boolean true or false", "ok: bool = true"],
            ["string", "UTF-8 immutable string", "name: string = \"Asha\""],
            ["bytes", "Raw byte buffer", "raw: bytes = b\"abc\""],
          ],
        },
        code: {
          filename: "types.kode",
          language: "kode",
          code: `n: int = 42              # explicit type
f = 3.5                  # inferred float
name: string = "Asha"    # explicit string
ok = true                # inferred bool

print("\${name} has \${n} (ok=\${ok}, f=\${f})")`,
          output: `Asha has 42 (ok=true, f=3.5)`,
          showLineNumbers: true,
        },
      },
      {
        id: "collections",
        title: "Lists and maps",
        paragraphs: [
          "Lists are written [T] and maps are written {string: T}. Map keys in Kode are always strings. Empty collection literals require a type annotation so the compiler knows their element type.",
        ],
        code: {
          filename: "collections.kode",
          language: "kode",
          code: `scores: [int] = [10, 20, 30]
empty_tags: [string] = []

ports: {string: int} = {
    "http": 80,
    "https": 443,
}

print(scores[1])
print(ports["https"])`,
          output: `20
443`,
          showLineNumbers: true,
        },
      },
      {
        id: "optionals-and-conversions",
        title: "Optionals and explicit conversions",
        paragraphs: [
          "A nullable value is written T? (for example int? or string?) and can hold either a value of type T or none. Numbers never convert implicitly between int and float; use int(x) or float(x).",
        ],
        code: {
          filename: "optionals.kode",
          language: "kode",
          code: `nick: string? = none
display = nick ?? "anonymous"

whole = 5
ratio = float(whole) / 2.0

print(display)
print(ratio)`,
          output: `anonymous
2.5`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 6,
    slug: "operators",
    title: "Operators",
    shortTitle: "Operators",
    group: "language-basics",
    description:
      "Arithmetic, comparison, logical (and, or, not), range (..), and optional-handling operators (??, ?., !) in Kode.",
    keywords: ["operators", "arithmetic", "logical", "range", "coalescing", "unwrap"],
    sections: [
      {
        id: "arithmetic-comparison",
        title: "Arithmetic and comparison",
        paragraphs: [
          "Standard arithmetic operators (+, -, *, /, %) and comparison operators (==, !=, <, <=, >, >=) require matching types on both sides.",
        ],
        table: {
          headers: ["Category", "Operators", "Notes"],
          rows: [
            ["Arithmetic", "+  -  *  /  %", "No implicit int/float mixing"],
            ["Comparison", "==  !=  <  <=  >  >=", "Evaluates to bool"],
            ["Logical", "and  or  not", "Short-circuiting boolean operators"],
            ["Range", "start..end", "Half-open range [start, end)"],
            ["Optional", "??  ?.  !", "Default fallback, safe chain, force unwrap"],
          ],
        },
      },
      {
        id: "logical-and-optional",
        title: "Logical and optional operators",
        paragraphs: [
          "Kode uses readable keywords (and, or, not) for boolean logic. For optionals, ?? supplies a fallback when a value is none, ?. safely accesses a member or method on an optional, and ! unwraps a known-present optional.",
        ],
        code: {
          filename: "operators.kode",
          language: "kode",
          code: `age = 24
verified = true

if age >= 18 and verified {
    print("access granted")
}

port: int? = none
active_port = port ?? 8080
print("listening on \${active_port}")`,
          output: `access granted
listening on 8080`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 7,
    slug: "functions",
    title: "Functions",
    shortTitle: "Functions",
    group: "language-basics",
    description:
      "Define typed functions, default parameters, named arguments, expression bodies, first-class functions, and closures.",
    keywords: ["fn", "functions", "parameters", "default", "named arguments", "closures"],
    sections: [
      {
        id: "function-definitions",
        title: "Declaring functions",
        paragraphs: [
          "Functions are introduced with fn. Parameter types are always explicit, and the return type follows ->. Omit -> when a function does not return a value.",
        ],
        code: {
          filename: "functions.kode",
          language: "kode",
          code: `fn add(a: int, b: int = 0) -> int {
    return a + b
}

fn double(n: int) -> int => n * 2

print(add(2, 3))
print(add(10))
print(double(21))`,
          output: `5
10
42`,
          showLineNumbers: true,
        },
      },
      {
        id: "named-args-and-closures",
        title: "Named arguments and closures",
        paragraphs: [
          "Callers can pass arguments by name (name: value) for clarity. Functions are first-class values, and inline closures use |param: Type| body syntax.",
        ],
        code: {
          filename: "closures.kode",
          language: "kode",
          code: `fn apply(x: int, transform: fn(int) -> int) -> int {
    return transform(x)
}

add_ten = |x: int| x + 10
print(apply(x: 5, transform: add_ten))`,
          output: `15`,
          showLineNumbers: true,
        },
      },
    ],
  },
  {
    number: 8,
    slug: "classes-and-objects",
    title: "Classes and Objects",
    shortTitle: "Classes & Objects",
    group: "abstraction-and-modules",
    description:
      "Model reference-counted objects with fields, default values, named-argument constructors, and methods.",
    keywords: ["class", "object", "methods", "constructor", "self", "fields"],
    sections: [
      {
        id: "defining-classes",
        title: "Defining a class",
        paragraphs: [
          "Classes group typed fields and methods. Fields with default values are optional when constructing an instance. Constructors accept named arguments matching the field names.",
        ],
        code: {
          filename: "user.kode",
          language: "kode",
          code: `class User {
    name: string
    tags: [string] = []

    fn greet() -> string => "Hi, \${self.name}"

    fn add_tag(tag: string) {
        self.tags.add(tag)
    }
}

u = User(name: "Asha")
u.add_tag("admin")
print(u.greet())
print(u.tags.len())`,
          output: `Hi, Asha
1`,
          showLineNumbers: true,
        },
      },
      {
        id: "reference-semantics",
        title: "Reference semantics",
        paragraphs: [
          "Class instances are allocated on the heap and managed by deterministic reference counting. Assigning a class instance to another variable shares the reference rather than copying all fields.",
        ],
        callout: {
          variant: "tip",
          title: "Classes vs. Enums",
          body: "Use class for reference-counted objects with methods and interfaces. Use enum with payload variants and match for closed state machines.",
        },
      },
    ],
  },
];
