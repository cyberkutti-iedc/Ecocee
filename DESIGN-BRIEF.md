# Kode Landing Page Design Brief (`DESIGN-BRIEF.md`)

**Target**: `https://kode.ecocee.in/` (`app/kode/page.tsx` — home landing page only)  
**Source of truth**: `ecocee/Kode` (`v0.3.12`, Runtime ABI `0006`, Apache-2.0, `docs/site/status.json`, `benchmarks/report.md`, `Cargo.toml`)

---

## 1. Three Hero Concepts

### Concept A — "The Live Compile Pipeline Stage" (Selected)
Above a crisp off-white canvas (`#F8F9FA`), a massive `84px–104px` tight-tracked `Space Grotesk` / `Inter` headline (`Write. Compile. Ship.`) anchors the left/center alongside a one-sentence definition, primary `Install Kode` + secondary `Read the guide` buttons, and an honest beta status strip (`Beta v0.3.12 · Runtime ABI 0006 · macOS arm64 & Linux x86-64 · Windows preview`). Below or beside it sits a deep `#0B0D10` dark "stage" framing an interactive 5-step compile pipeline (`Source (.kode)` → `Type Checker` → `MIR` → `LLVM IR` → `Native Binary · 983,376 B`), explicitly labeled **"How `kode build` works (pipeline walkthrough)"**—clicking or auto-stepping highlights the exact transformation from `examples/basics/hello.kode` to a standalone native executable, framed by a subtle cursor-reactive glyph/grid field in Ember `#FF5B1F` and Sun `#FFC233` (with a visible Pause/Play toggle).

```text
+------------------------------------------------------------------------------+
| [Kode]  v0.3.12    Guide  Examples  Errors  Reference  Status    [Install]   |
+------------------------------------------------------------------------------+
|  BETA v0.3.12 · ABI 0006 · MACOS ARM64 & LINUX X86-64 · WINDOWS PREVIEW      |
|                                                                              |
|  Write. Compile. Ship.                        [ Install Kode ] [ Read guide ] |
|  One .kode file in, one native binary out.                                   |
|  No runtime. No GC. Reference-counted memory.                                |
|                                                                              |
|  +------------------------------------------------------------------------+  |
|  | DARK STAGE (#0B0D10) · HOW `kode build` WORKS     [Pause motion]       |  |
|  | [1 Source] -> [2 Checker] -> [3 MIR] -> [4 LLVM IR] -> [5 Binary <1MB] |  |
|  |------------------------------------------------------------------------|  |
|  |  1  // examples/basics/hello.kode          $ kode build hello.kode     |  |
|  |  2  print("hello, world")                  -> hello (983,376 bytes)    |  |
|  +------------------------------------------------------------------------+  |
+------------------------------------------------------------------------------+
```

**Why Concept A wins**: It combines Antigravity's big, confident scale and interactive stage with Bun/Deno's immediate developer clarity. It makes Kode's core differentiator (ahead-of-time LLVM compilation to one `< 1 MB` native binary with no GC) tangible in 3 seconds without faking live compilation or using purple/AI tropes.

### Concept B — "Split Terminal + Benchmark Race"
A 50/50 split hero: left column holds the `76px` headline, OS-tabbed install snippet (`macOS / Linux` / `Windows`), and primary CTAs; right column holds a dark terminal replaying `kode run` alongside an animated `loop_mod` / `mandel` bar comparison.
*Rejected as primary hero*: Putting benchmarks in the hero forces `fib`/`sieve` methodology caveats into the first screen and leaves the compilation pipeline (source → checker → MIR → LLVM → native binary) unexplained above the fold. Benchmarks work much better in their dedicated section with full methodology and unfavorable `sieve` results visible.

### Concept C — "Full-Screen Dark Monolith"
A full-bleed `#0B0D10` hero with centered `112px` typography and a single oversized code editor window overlapping the fold, transitioning to light sections below.
*Rejected*: Starting full-dark makes the sticky light navigation bar feel disconnected and reduces contrast for the primary `Install` action; a light architectural top canvas dropping into an intentional `#0B0D10` hardware/compiler stage creates stronger rhythm and depth.

---

## 2. Visual Identity & Palette Evaluation (Zero Hues in 240°–320°)

### Option 1 — **Ember & Ink** (Selected)
- `--kode-ink`: `#0B0D10` (hue ~216°, cool charcoal-black)
- `--kode-surface`: `#FFFFFF`
- `--kode-surface-raised`: `#F4F5F7`
- `--kode-stage`: `#0B0D10` (dark code/terminal stage), `--kode-stage-raised`: `#14171D`
- `--kode-border`: `#E2E4E9` (light) / `#252A34` (dark stage)
- `--kode-text`: `#0B0D10` (light) / `#F4F5F7` (dark stage)
- `--kode-muted`: `#525866` (light, 7.1:1 on `#FFFFFF`) / `#9CA3AF` (dark stage, 7.6:1 on `#0B0D10`)
- `--kode-accent`: `#FF5B1F` ("Ember" orange, hue `16°`) — text-safe variant `#D93E07` (`4.75:1` on `#FFFFFF`, `4.54:1` on `#F4F5F7`) for small text/links; `#FF5B1F` on `#0B0D10` is `6.3:1` (passes AA large & normal!).
- `--kode-accent-secondary`: `#FFC233` ("Sun" amber-yellow, hue `42°`, `12.1:1` on `#0B0D10` dark stage)
- `--kode-success`: `#15803D` (light) / `#4ADE80` (dark)
- `--kode-warning`: `#B45309` (light) / `#FBBF24` (dark)
- `--kode-error`: `#DC2626` (light) / `#F87171` (dark)

### Option 2 — Signal Red & Slate
- Ink `#0F1115`, surface `#FFFFFF`, primary `#E11D48` (rose-red, `347°`), secondary `#F59E0B` (`38°`).
- *Rejected*: Crimson/rose reads as error/alert state on compiler diagnostics.

### Option 3 — Cobalt & Brass
- Ink `#0A0E14`, primary `#0055FF` (`220°`), secondary `#D97706` (`32°`).
- *Rejected*: `#0055FF` sits too close to standard SaaS blue and lacks the distinctive warmth of Ember `#FF5B1F` + Sun `#FFC233`.

### Logo Strategy (Flagged for Owner Approval)
- The existing `public/kode/logo.png` (purple/violet 3D owl) is **left completely untouched** in `public/kode/logo.png` and in the navbar if desired, or paired with two new CSS-filtered / SVG site variants in `public/kode/`:
  1. **Monochrome Ink/White** (`logo-mono.svg` already exists; we will add a clean ink `#0B0D10` / white `#FFFFFF` treatment for the header/footer).
  2. **Ember variant** (optional CSS/badge accent for the landing page, **flagged for owner approval** before replacing any brand mark).

---

## 3. Typography & Motion Architecture
- **Display**: `Space Grotesk` (`72px–104px` hero `<h1>`, `-0.035em` tracking) — geometric, technical, expressive.
- **Body**: `Inter` (`17px–18px` body copy, `1.6` line-height).
- **Code**: `JetBrains Mono` (`13.5px–14px`).
- **Motion tokens** (`lib/kode-motion.ts` + `app/kode/kode-landing.css`):
  - Durations: `120ms` (`fast`), `200ms` (`base`), `320ms` (`medium`), `600ms` (`slow`), `1000ms` (`choreo`).
  - Easings: `emphasized: cubic-bezier(0.2, 0, 0, 1)`, `decelerate: cubic-bezier(0.05, 0.7, 0.1, 1)`, `accelerate: cubic-bezier(0.3, 0, 0.8, 0.15)`.
  - Stagger: `45ms`.
  - Strict rules: `transform` and `opacity` only, IntersectionObserver + `document.visibilityState` pausing for offscreen/hidden animations, visible Pause toggle on hero background field, full `prefers-reduced-motion` static fallback, 100% SSR HTML content.
