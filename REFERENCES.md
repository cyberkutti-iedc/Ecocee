# Reference Study (`REFERENCES.md`)

Inspected live in headless Chromium at desktop (`1280x800`, scrolled to hero and ~35% scroll) and mobile (`390x844`) widths. Screenshots and raw DOM/computed-style measurements are stored in `scratch/refs/` (`metrics.json`, `*-desktop-hero.png`, `*-desktop-mid.png`, `*-mobile.png`).

---

## 1. Google Antigravity (`https://antigravity.google/`) — Primary Reference
- **Type scale & hierarchy**: Desktop `<h1>` at `80px` (`Google Sans Flex`) vs `16px` body (5:1 scale ratio), scaling down to `37.6px` on mobile (`390px`).
- **Hero staging**: Full-viewport white canvas with generous negative space, a single centered `<h1>`, two pill CTAs (`Open web app` + solid dark `Download`), and an interactive `<canvas>` particle/motion field (`canvasCount: 1`).
- **Motion & pacing**: Long-form scroll storytelling (`10,101px` height, `12.6x` viewport aspect) with embedded video demos (`videoCount: 2`) that break up text into scannable chapters.
- **Mobile discipline**: Zero horizontal overflow (`overflowX: false`); header collapses cleanly into a compact top bar without crowding the hero.

## 2. Linear (`https://linear.app/`)
- **Dark-stage precision**: Deep near-black surface (`#08090A` / `#0B0D10`) with razor-thin `1px` hairline borders and layered product windows receding in depth.
- **Type & tracking**: Tight negative tracking (`-0.44px` on `44px` hero `<h1>`, `24px` mobile) paired with `16px` body (`Inter Variable`).
- **Interactive depth**: Overlapping foreground/background product panes create clear Z-axis separation without heavy drop shadows or blur.
- **Pacing**: `8,731px` height with alternating full-width feature showcases and tight 2–3 column capability grids.

## 3. Vercel (`https://vercel.com/`)
- **Architectural grid**: Crisp `1px` neutral borders (`#EAEAEA` on `#FAFAFA`) frame every section into a visible structural grid.
- **Tight display typography**: `64px` `GeistSans` with aggressive `-3.84px` (`-0.06em`) tracking gives two-word headlines immediate authority.
- **Scroll pinning**: Uses sticky sections (`stickyCount: 2`) to anchor explanations while visuals update alongside.
- **Restraint**: Monochrome surface hierarchy lets interactive product previews carry the visual weight.

## 4. Framer (`https://www.framer.com/`)
- **High-contrast rhythm**: Dark canvas (`rgb(0,0,0)`) with `54px` tight-tracked display headings (`-2.16px`) and `36px` mobile headings.
- **Motion density**: `18` active Web Animations in the viewport plus sticky scroll choreography (`stickyCount: 1`) and embedded product video.
- **Bento & showcase**: Alternates wide editorial statements with multi-tile feature grids that reveal interactive controls on hover.
- **Pacing**: Deep vertical journey (`12,438px`) that alternates hero statements, interactive UI cards, and proof points.

## 5. Stripe (`https://stripe.com/`)
- **Layered canvas depth**: Uses a dedicated `<canvas>` gradient/mesh layer (`canvasCount: 1`) behind crisp dark typography rather than flat CSS blobs.
- **Scale & rhythm**: `48px` (`-0.96px` tracking) hero `<h1>` with high-contrast inline emphasis and a sticky product-storytelling band (`stickyCount: 1`).
- **Scroll choreography**: `14,691px` long-form layout where interactive UI mockups stay anchored while developer/business copy scrolls past.
- **Micro-precision**: Every CTA and card uses crisp borders and subtle elevation transitions without heavy shadows.

## 6. Zed (`https://zed.dev/`)
- **Editorial serif + mono contrast**: Pairs `plexSerif` (`44.8px`, `-0.896px` tracking) for headlines with technical UI chrome (`4` `<canvas>` elements, `stickyCount: 1`).
- **Editor as hero**: Puts the actual code editor / collaboration surface front and center instead of abstract marketing graphics.
- **Compact pacing**: `6,025px` height (`7.5x` viewport) keeps the narrative tight and developer-focused.
- **Mobile**: Cleanly adapts `44.8px` -> `41.75px` with zero horizontal overflow.

## 7. Warp (`https://warp.dev/`)
- **Mono-display identity**: Uses `azeretSemiMono` (`54px`) for the hero `<h1>`, signaling a terminal/systems tool immediately.
- **Terminal-first staging**: Interactive terminal/workflow canvas (`canvasCount: 1`, `stickyCount: 1`) sits directly in the primary visual slot.
- **Scroll storytelling**: `9,899px` journey stepping from prompt/CLI ergonomics to team/cloud workflows.
- **Clear visual contrast**: Crisp dark terminal surfaces framed against light/neutral editorial sections.

## 8. Ghostty (`https://ghostty.org/`)
- **Minimal dark focus**: Single-viewport (`800px`) dark surface (`rgb(15, 15, 17)`) that lets the terminal window speak for itself.
- **Zero clutter**: Minimal chrome, high text contrast (`#FFFFFF` on `#0F0F11`), and direct download/install affordances.
- **Systems credibility**: Feels engineered rather than marketed—no filler paragraphs.

## 9. Bun (`https://bun.sh/`)
- **Hero install + proof**: `76.3px` (`Archivo`, `-1.14px` tracking) headline paired side-by-side with an OS-tabbed install command (`macOS & Linux` / `Windows`) AND a live animated benchmark bar race with a `"replay in real time"` trigger.
- **High-energy contrast**: Crisp `#FFFFFF` background, `#0A0A0A` ink, and a bold non-purple accent color give unmistakable identity.
- **Sticky feature sections**: `stickyCount: 2` across `9,822px` height to walk through runtime, bundler, and test runner capabilities.
- **Mobile**: Hero stacks cleanly (`49.7px` `<h1>`, `overflowX: false`) with install command staying immediately usable.

## 10. Deno (`https://deno.com/`)
- **Light header + dark hero stage**: Clean light navigation bar above a dark hero stage (`70.4px` `Inter`, `-1.76px` tracking).
- **Interactive capability wheel**: Right side of the hero cycles/highlights real toolchain commands (`compiler`, `test runner`, `formatter`, `linter`, `type checker`).
- **Sticky choreography**: `stickyCount: 3` across `15,511px` with `canvas` + `video` support.
- **Direct comparison & honest framing**: Leads with concrete capabilities rather than vague slogans.

## 11. Astro (`https://astro.build/`)
- **Expressive display type**: `Obviously` (`48px`) paired with `ui-sans-serif` body gives strong personality while keeping docs/content legible.
- **Bento & ecosystem**: Alternates dark starry/technical stages with crisp feature cards and real framework metrics.
- **Zero overflow on mobile**: Scales `48px` -> `30px` cleanly at `390px`.

## 12. Go (`https://go.dev/`)
- **Information clarity**: Compact `3,840px` (`4.8x` viewport) page with `39.2px` heading, clear "Get Started" / "Download" actions, and an interactive playground/snippet switcher right in the hero.
- **Credibility**: Zero hype, plain language, clear standard library and tooling links.

## 13. Rust (`https://www.rust-lang.org/`)
- **Bold typographic identity**: `96px` display `<h1>` (`Alfa Slab One`) vs `18px` body (`Fira Sans`)—a 5.3:1 scale jump that feels iconic and unmistakable.
- **Readable body size**: `18px` body text makes technical explanations effortless to scan.
- **Compact & honest**: `3,490px` total height, clear domain cards (CLI, WebAssembly, Networking, Embedded), direct install and book links.

## 14. Zig (`https://ziglang.org/`)
- **Radical honesty**: Plain-spoken systems language positioning, upfront status, direct download/release links, and minimal `3,602px` layout.
- **Code-first proof**: Shows real language semantics and compiler guarantees without marketing padding.

## 15. Material Design 3 Motion (`https://m3.material.io/styles/motion`)
- **Physics & easing**: M3 emphasizes spatial springs/emphasized curves (`cubic-bezier(0.2, 0, 0, 1)` for emphasized settle, `cubic-bezier(0.3, 0, 0.8, 0.15)` for accelerate/exit, `cubic-bezier(0.05, 0.7, 0.1, 1)` for decelerate/enter) over linear timing.
- **Duration tiers**:
  - `120ms` (micro state changes: button press, icon swap, focus)
  - `200ms` (standard UI transitions: tab indicator, copy confirmation, tooltip)
  - `320ms` (container/panel transitions: bento expand, pipeline step highlight)
  - `600ms` (emphasized hero/stage entrance, benchmark bar fill)
  - `1000ms` (slow ambient/choreographed sequence only when non-blocking)
- **Choreography**: Stagger related siblings (`40ms–60ms` step) along one reading direction; animate `transform` and `opacity` only; respect `prefers-reduced-motion` by jumping directly to final resting states.
