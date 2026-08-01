# Design Revisions — accepted from independent senior review (pre-implementation)

> **Superseded in part by docs/CHANGE_REQUEST_02.md** (2026-07-31, round 2):
> the `/work` routes described below no longer exist, and the type stack is
> now licensed Futura LT only. Read this document as the record of round 1.

These decisions OVERRIDE earlier docs where they conflict.

1. **Stitch renderer is the load-bearing system, not a wipe.** `src/motion/stitch.ts`
   draws X-stitches (two diagonal strokes per square cell) on a single 2D canvas.
   Three modes: (a) media raster — sample image/video luminance at ~40×24 cells,
   stitch size maps to darkness, scroll/timeline resolves stitches → photography;
   (b) reveal — cell fill order sampled from a real motif bitmap (It Grows Within
   Illustrator screenshots), not grid-end stagger; (c) transition wipe (loader,
   routes). One renderer everywhere. Prototyped before page work. Never per-cell
   DOM over video.
2. **Display caps are code, not taste.** Data layer: `maxDisplayCss =
   intrinsicWidth/1.5` (hero placements /2), unit-tested; dev-mode assertion logs
   any slot exceeding an asset's cap.
3. **Palestine Books redesigned**: no full-screen covers. 2×3 grid ≤400 CSS px per
   cover; the case is built around the recoloring system — one tatreez field
   morphing through six country palettes (site-drawn via the stitch renderer, so
   enlargement is stylization); composite detail crops only as sub-legible bands.
4. **Horan demoted to strong-tier layout** (still narratively featured): stacked
   small spreads + border-anatomy chapter (crimson stitch borders explained by
   crops ≤300 CSS px). Rhythm = border anatomy, distinct from Palestine.
5. **Cut cloned signatures**: physics statement ✂, odometer hero digits ✂,
   word-confetti reveal ✂. Cap ~3 recognizable moves per reference; the stitch
   system generates replacements.
6. **Hero re-authored**: home hero = Zad 5184px DSLR still rendered *through* the
   stitch raster, resolving toward photography on scroll under the name lockup.
   Zad videos are exclusive to the Zad case study; poster-first + IO-gated play,
   `preload="none"` on mobile.
7. **Route transitions**: link-interception module (preventDefault → stitch wipe
   in → router.push → wipe out on mount) + manual scroll restoration; popstate
   falls back to instant-cover wipe.
8. **Statement section**: one short concrete line over a rust-print fabric crop
   (real It Grows Within texture), not CV-speak on flat dark.
9. **Arabic UI strings**: single approved list only — project titles and text
   visible in Diana's material. Authored Arabic beyond that is limited to the hero
   accent «فن · تصميم» and closing «تعال نحكي», both flagged in CONTENT_GAPS for
   Diana's sign-off; nothing added ad hoc.
10. **Meta notation**: exhibition-catalogue numbering — `plate 03 / لوحة ٠٣` — not
    Olha's `wrk/03` developer chips.
11. **Typography**: Fraunces art-directed (opsz 144, wght 300–400 display,
    tracking ≈ −0.05em, lh 0.9) — never defaults. Arabic display: **Noto Kufi
    Arabic** (grid geometry echoes tatreez), not Readex Pro. Bilingual lockups
    (hero + Zad title) are the first visual test built.
12. **It Grows Within finale**: height-fit portrait plate on dark ground (gallery
    hang), settle animates the frame, not the 1440px image.
13. **Exploit the DSLR files**: 2–3 authored extreme-detail crops per art project
    (jameed texture, stitch macro, rust bloom) generated in the asset pipeline as
    full-bleed interstitial bands.
14. **Phasing**: Phase 1 ship = motion core + stitch renderer + home + It Grows
    Within, Zad, All That Pulse case studies + /work list + /about + compact
    template for all remaining projects. Phase 2 upgrades Palestine, MetaFour,
    Horan, KITCO, Rowaq, Yamam, Packaging, Ajbal to authored rhythms.
