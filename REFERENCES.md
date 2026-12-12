# MNC Reference Study (`REFERENCES.md`)

Inspected live in headless Chromium at `1440x900` (hero + 35% scroll) and `390x844` mobile widths. Screenshots and measurements are saved in `scratch/refs-mnc/` (`metrics.json`, `*-1440-hero.png`, `*-1440-mid.png`, `*-390.png`).

---

## 1. Google Antigravity (`antigravity.google` — Home, Product, Use Cases, Pricing)
1. **Zero eyebrow clutter & bold scale**: The home hero centers an `80px` `Google Sans Flex` headline directly above two pill CTAs without any small mono label or pill badge stacked above it; `/use-cases` opens with a `54px` (`-0.95px` tracking) statement.
2. **High-contrast rounded product stages**: Instead of uniform bordered cards, `/home` and `/product` alternate open light editorial space with full-width dark rounded (`~28px`) product frames showing real terminal diffs and agent workflows (`antigravity-home-1440-mid.png`).
3. **Interactive hero + embedded motion**: Home uses a full-viewport `<canvas>` interaction field plus `2` embedded videos (`6` videos on `/product`) so product behavior is demonstrated rather than described.
4. **Long-form editorial pacing**: `10,621px` on home and `6,419px` on `/product` give each capability a full viewport-height stage (`900px–1,249px` per band) rather than cramming 6 tiles into one row.
5. **Distinct page compositions**: `/home`, `/product`, `/use-cases`, and `/pricing` share the same typography and pill CTA tokens (`#0B0D10` / `#F8F9FC`) while each page uses a different layout tailored to its job.

## 2. Android (`android.com`)
1. **Hero product bleed**: A centered `60px` (`-1.5px` tracking) headline sits above pill CTAs while real hardware devices bleed across the bottom edge of the `1440x900` viewport (`android-1440-hero.png`).
2. **Full-bleed color-blocked bands**: Sections span `1,064px–1,131px` in height with distinct full-bleed surface shifts rather than alternating thin white/gray strips.
3. **Pinned scroll choreography**: Uses `sticky` containers (`stickyCount: 2`) paired with `10` auto-playing `<video>` product moments that swap cleanly as you scroll.
4. **Zero-template section variety**: Every band has its own visual focal point—device strip, split feature showcase, interactive carousel—with zero repeated "eyebrow + h2 + 3 cards" blocks.
5. **Responsive parity**: Scales cleanly to `390x844` without horizontal overflow while keeping primary actions large and thumb-friendly.

## 3. JetBrains (`jetbrains.com`)
1. **Sticky progress-tracked storytelling**: Uses `4` sticky scroll-pinned sections (`jetbrains-1440-mid.png`) with a vertical left-edge progress indicator that fills as you scroll while real IDE UI/theme menus swap on the right.
2. **Real product UI as art**: Showcases authentic editor syntax, theme pickers, and stacked IDE frames rather than generic icons or abstract illustrations.
3. **Deep dark staging with high-saturation accents**: Anchors sections on `#000000` with oversized `2,496px–4,100px` multi-beat chapters (`12,575px` total height) and sharp color-block transitions.
4. **Expressive display pairing**: Combines `JetBrains Sans` display typography with crisp monospace product labels inside the IDE frames.
5. **Pacing & focus**: Each section focuses on one workflow (`For devs`, `For teams`, `For orgs`, `Customizable`) before transitioning to the next color/surface block.
