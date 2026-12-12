# Kode Website Audit (`AUDIT.md`)

**Date:** 2026-12-12  
**Target:** `https://kode.ecocee.in/` (`WEB/app/kode/*`, `WEB/app/_components/*`, `WEB/proxy.ts`, `WEB/next-sitemap.config.js`)  
**Source of truth:** `https://github.com/ecocee/Kode` (cloned locally at `../Kode`, commit `ebfa358`, `Cargo.toml` version `0.3.12`)

---

## 1. Baseline Architecture & Build

- **Framework:** Next.js `16.3.0-preview.5` (Turbopack, `cacheComponents: true`), React `19.0.0`, TypeScript `5.x`, Tailwind CSS `3.4.1`, `next-sitemap` `4.2.3`.
- **Routing (`proxy.ts`):** Requests to `kode.ecocee.in/<path>` rewrite internally to `/kode/<path>` when `<path>` does not already start with `/kode`. Both `kode.ecocee.in/*` and `ecocee.in/kode/*` currently serve pages without 301 canonical host enforcement.
- **Baseline checks:**
  - `npx tsc --noEmit`: **Passed** (exit code `0`).
  - `npm run lint` (`next lint`): **Failed / Misconfigured** — `Invalid project directory provided, no such directory: .../WEB/lint` (Next.js 16 CLI no longer accepts `next lint` without explicit ESLint CLI).
  - `npm run build`: **Passed** (exit code `0`, `48/48` routes built, `next-sitemap` generated `sitemap.xml` and `sitemap-0.xml`).

---

## 2. Prioritized Findings

### P0 — Canonical Host, SEO & Metadata Consistency
1. **Split canonical hosts:** `/kode` (`app/kode/page.tsx`) and `/kode/guide` (`app/kode/guide/page.tsx`) canonicalize to `https://ecocee.in/kode/...`, while `/kode/examples`, `/kode/showcase`, and `/kode/guide/[slug]` use `https://kode.ecocee.in/...` or `https://ecocee.in/kode/...`. `sitemap-0.xml` emits `https://ecocee.in/kode/...` for everything.
2. **Stale/wrong metadata:**
   - `app/kode/page.tsx` includes `meta keywords` (`"Rust compiler"`, `"Python alternative compiled"`), `geo.placename` / `geo.position` / `ICBM` (via `app/layout.tsx` or Kode pages), `"built-in PostgreSQL"` in `DESC` (conflicts with `docs/database.md` package design), and `Ecocee` vs `Ecocee Technologies` publisher inconsistency.
   - `app/kode/examples/page.tsx` lacks `og:image` and inherits Ecocee's root `twitter:title` / `description`.
3. **Footer attribution loop:** `DocsShell.tsx` `"Ecocee"` link points to `/` (`kode.ecocee.in/` on the subdomain) instead of `https://ecocee.in/`.
4. **301 Redirects:** `ecocee.in/kode/*` should 301 redirect to `https://kode.ecocee.in/*`, and `/kode/guide/structs-and-enums` should 301 redirect to `/kode/guide/enums-and-matching`.

### P0 — Factual Accuracy vs. `../Kode` Repository
1. **Hard-coded facts instead of `docs/site/status.json`:** Version, error code count, ADR count, spec chapters, implemented areas, limits, and platform matrix are duplicated across `hero.tsx`, `sections.tsx`, `docs-data-part1.ts`, and `docs-data-part2.ts`.
2. **Benchmark table mismatch (`app/_components/sections.tsx` vs `../Kode/benchmarks/report.md`):**
   - `fib`: site has Go `145 ms`, Node `366 ms`, Python `3,115 ms`; `report.md` has Go `91 ms`, Node `204 ms`, Python `5,122 ms` (`fib` is an optimizer inlining artifact, not a language comparison).
   - `collatz`: site has Kode `255 ms`; `report.md` has `204 ms` (`1.33×` C).
   - `sieve`: site has Node `334 ms`, Kode `30 ms`; `report.md` has Node `170 ms`, Kode `31 ms` (`2.41×` C).
   - Site claims `Python 3.14`; `report.md` ran `Python 3.9.6`.
   - Site claims `"vs Python 14.5 MB"` peak memory, which does not exist in `report.md` (`Python` peak RSS in `report.md` is `8,624–8,720 KB` on `fib`/`loop_mod`/`mandel`, `89,024 KB` on `sieve`).
3. **Binary size mismatch:** Site claims `~295 KB`; `Cargo.toml` (`0.3.12`) states stripped `hello world` is `983,376` bytes (`~960 KB`, i.e. `< 1 MB stripped`).
4. **Install / prerequisites wording:** Hero says `"Needs Rust 1.91+ and a C compiler"` without distinguishing prebuilt releases (only need `clang`/linker) vs building from source (needs Rust `1.91+`). Hero macOS button hardcodes `kode-v0.3.12-macos-arm64.tar.gz` instead of resolving release metadata or linking cleanly.
5. **Guide slug & numbering:** `/kode/guide/structs-and-enums` still has the old `structs` slug even though Kode has no structs; `DocsShell` sidebar lists topic `8` (`Classes & Objects`) under Abstraction & Modules *after* topics `9–11` (`Types & Control Flow`), causing out-of-order numbering (`1..7, 9, 10, 11, 8, 12..16`).
6. **Home limits visibility:** `STATUS.md` deliberate limits (cycles leak without `weak`, no C FFI, no package registry, no DWARF/backtraces, TLS thread-per-connection ceiling ~1,024, self-hosting front-end only) are not shown directly on the Kode home page.
7. **Showcase badge host mismatch:** `ShowcaseClient.tsx` links badge image to `ecocee.in/kode/built-with-kode.svg` while the link target is `kode.ecocee.in/showcase`.

### P1 — Design, Interactive & Asset Violations
1. **Purple palette, gradients, blur, ticker & mini-game on home page:**
   - `app/kode/kode.css`, `hero.tsx`, `sections.tsx`, and `client.tsx` use purple (`#7B2FBE`, `#140A20`, `#1B0B2E`), radial gradients, `OwlGame` mini-game, `ComboStage` decorative ticker (`"kode build --release..."` repeated 14×), and `NumberCounter` starting at `0` without JS.
   - Must transition to a restrained, light-first neutral palette (white/neutral surfaces, `1px` borders, one restrained accent, no purple, no gradients, no glassmorphism, no decorative animations/game/ticker, motion `<150ms` only for state changes).
2. **FAQ SSR visibility:** `KodeFAQ` only renders the active answer in DOM (`{isOpen && <p>...</p>}`), hiding the other 4 answers from non-JS crawlers/SSR HTML.

### P1 — Missing Repository-Backed Pages
- `/errors` index & `/errors/[code]` for all **98** error codes from `../Kode/docs/reference/errors/index.md`
- `/reference` (and `/reference/[chapter]`) for the **13** spec chapters (`../Kode/docs/reference/spec/`)
- `/decisions` (and `/decisions/[id]`) for the **56** ADRs (`../Kode/docs/adr/`)
- `/status` for `../Kode/docs/STATUS.md` + platform matrix
- `/benchmarks` for `../Kode/benchmarks/report.md` + methodology

### P2 — Accessibility & Performance
- Verify zero `0` initial stat counters without JS, `44px` minimum tap targets, AA contrast in light mode, zero horizontal overflow at `320px`, and complete `BreadcrumbList` / `SoftwareApplication` / `TechArticle` / `FAQPage` JSON-LD validation.

