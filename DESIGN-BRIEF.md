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

## 2. Color-Blocked Palette & Contrast Verification (Kotlin-Inspired Violet & Purple)

- **Primary Violet**: `#7F52FF` with `#FFFFFF` text (`4.61:1` AA normal PASS).
- **Darkened Violet Text**: `#5B28D6` on `#F8F6FF` Paper (`7.21:1` AA normal PASS).
- **Deep Purple**: `#3B1D8F` with `#FFFFFF` (`11.94:1`) and `#DDD6FE` (`8.6:1`) text.
- **Ink**: `#0E0A1F` with `#F8F6FF` (`18.13:1`) and `#B8AEDB` (`9.35:1`) text.
- **Paper**: `#F8F6FF` with `#0E0A1F` (`18.13:1`) and `#4A4266` (`8.67:1`) text.
- **Accent Gradient**: `linear-gradient(135deg, #7F52FF 0%, #C811E1 52%, #E44857 100%)` used sparingly on hero `native.` and primary button hover.

## 3. Mascot
- Navbar uses the existing violet Kode logo (`/kode/logo.png`).
- Hero features `KodeHeroOwl` recolored to `#0E0A1F` + `#7F52FF` + `#F8F6FF` + `#C811E1` with cursor-tracking pupils.
