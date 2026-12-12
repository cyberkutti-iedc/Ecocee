# Kode Landing Page Design Brief (`DESIGN-BRIEF.md`)

**Target**: `https://kode.ecocee.in/` (`app/kode/page.tsx` — home landing page only)  
**Source of truth**: `github.com/ecocee/Kode` (`v0.3.12`, Runtime ABI `0006`, Apache-2.0, `benchmarks/report.md`, `docs/site/status.json`, `examples/`)

---

## 1. Three Hero Concepts

### Concept A — "Giant Type + Cursor-Tracking Owl + Scroll-Compressed Binary" (Selected)
A full-bleed **Paper (`#FAF7F2`)** hero opens with a **120px–168px** tight-tracked `Space Grotesk` headline (`Ship native.`) breaking across the grid, paired with an interactive SVG owl (`owl-proposal.svg`, flagged for owner approval) whose pupils track the pointer smoothly via `framer-motion` springs. Below/beside the headline, a scroll-linked `useScroll` + `useTransform` transformation takes a real multi-line Kode program (`examples/web/api.kode` / `hello.kode`) and visually compresses it through the real compiler stages (`Source` → `Type Check` → `MIR` → `LLVM IR`) into a single native binary card whose SSR-seeded counter lands on the real measured size: **`295 KB` (`301,928 B`)** from `benchmarks/report.md`. Zero eyebrow labels, zero dot-grid canvas, zero auto-advancing tabs.

```text
+------------------------------------------------------------------------------+
| [Owl] Kode  v0.3.12    Guide  Examples  Errors  Reference  Status  [Install] |
+------------------------------------------------------------------------------+
|                                                                  [Owl SVG]   |
|  Ship                                                        (eyes track     |
|  native.                                                      mouse cursor)  |
|                                                                              |
|  Statically typed. LLVM AOT. No GC.           [ Install Kode ] [ Guide ]     |
|                                                                              |
|  +-- SCROLL-LINKED COMPRESSION STAGE (Ink #0B0D10) -----------------------+  |
|  |  hello.kode  -->  kode-sema  -->  MIR  -->  LLVM  -->  295 KB (301,928 B) |
|  +------------------------------------------------------------------------+  |
+==============================================================================+
| FULL-BLEED EMBER (#FF5B1F) INSTALL BAND                                     |
```

**Why Concept A wins**: It delivers Antigravity-grade typographic scale, JetBrains/Android-grade color blocking (Paper `#FAF7F2` → Ink `#0B0D10` → Ember `#FF5B1F`), a living brand mascot (cursor-tracking owl), and a scroll-driven transformation tied directly to Kode's real `295 KB` (`301,928 B`) binary artifact.

### Concept B — "Split Sun-Yellow Stage + Live Break-It Hero"
Opens on a full-bleed **Sun (`#FFC233`)** hero with `136px` black type on the left and the interactive "Break it" mutation switcher on the right.
*Rejected*: Putting compiler error mutations in the hero frames Kode around errors before showing what a compiled binary delivers. "Break it" works better as its own dedicated color-blocked interactive section after the scale story.

### Concept C — "Full-Bleed Ink Monolith"
Starts full-bleed **Ink (`#0B0D10`)** with `160px` Ember type and a pinned 3-second peak-memory race right above the fold.
*Rejected*: Starting full-bleed dark hides the warm Paper (`#FAF7F2`) editorial contrast and puts benchmarks ahead of installation and language identity.

---

## 2. Color-Blocked Palette & Contrast Verification (Zero Hues 240°–320°)

- **Paper**: `#FAF7F2` (warm off-white) with Ink `#0B0D10` text (`18.4:1` contrast) and muted `#44403C` (`9.6:1`).
- **Ink**: `#0B0D10` (deep cool-black) with Paper `#FAF7F2` text (`18.4:1`) and warm gray `#A8A29E` (`7.9:1`).
- **Ember**: `#FF5B1F` (hue `16°`) — used as full-bleed section surface with **Ink `#0B0D10`** text (`6.3:1` AA normal & large!) and `#1C1917` code blocks.
- **Sun**: `#FFC233` (hue `42°`) — used as full-bleed accent/feature band with **Ink `#0B0D10`** text (`12.1:1` AAA!).
- **Deep Warm Neutral**: `#1C1917` (stone-900) with `#FAF7F2` text (`16.7:1`) for tooling / status contrast.

## 3. Mascot & Proposal Flag
- Navbar retains `/kode/logo-ember.svg` (unchanged from `KodeChrome`).
- Hero features a new interactive SVG owl (`public/kode/owl-proposal.svg` / inline React wrapper `KodeHeroOwl`) with cursor-tracking pupils, **flagged for owner approval** in the final report.
