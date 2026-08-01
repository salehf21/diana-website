# Implementation Plan

> **Superseded in part by docs/CHANGE_REQUEST_02.md** (2026-07-31, round 2):
> the `/work` routes described below no longer exist, and the type stack is
> now licensed Futura LT only. Read this document as the record of round 1.

## Stack (mirrors proven ciao-style versions)
Next.js 16.2.12 · React 19 · TS strict · Tailwind v4 · GSAP 3.15 + ScrollTrigger ·
Lenis 1.3 · Vitest · Playwright. **No Three.js in v1** — the signature dither runs
on 2D `<canvas>`/DOM cells. Fonts via `next/font` (self-hosted at build): Fraunces
(display), Archivo (body/UI), Space Mono (meta), Readex Pro (Arabic display).

## Ported ciao-style infrastructure (see CIAO_STYLE_PATTERNS.md)
`lenis.ts` (singleton scroll authority) · `width-resize.ts` bus · `split-text.ts`
(a11y sr-clone) · `loader-math.ts` + `loader-state.ts` gates · `store.ts` +
`useAppState` · dom-fx trigger patterns · Playwright debug-surface pattern
(`window.__diana`, `NEXT_PUBLIC_DIANA_DEBUG=1`) · reduced-motion discipline ·
bfcache pagehide handling. NOT ported: master-timeline STAGE_TARGETS, section
pager (we use SD-style soft snap instead), all Ciao branding, Meshy, Three.

## New modules
- `src/motion/tokens.ts` — durations .4/.8/1.2, eases (SD customs as cubic-beziers:
  InOut .76,0,.24,1 · Out .25,1,.5,1 · In .5,0,.75,0), stagger .1
- `src/motion/dither.ts` — the tatreez dither grid: builds N×M cell overlay,
  `ditherIn/ditherOut(timeline)` with grid-end stagger; used by loader, route
  transitions (next/navigation + manual overlay), media reveals
- `src/motion/theme-scroll.ts` — per-element theme switching against `[data-bg]`
  sections (SD §4 pattern)
- `src/motion/reveals.ts` — heading/line/image reveal vocabulary (Olha double-mask,
  center-out letters; SD word-confetti reserved for hero)
- `src/motion/snap.ts` — soft Lenis snap of `[data-snap]` ≥1024 (SD §8)
- `src/motion/cursor.ts` — cursor pill system (view/drag/copied) with quickTo
- `src/components/` — Header, Footer, Chapter, MediaMask, DragStrip, Marquee,
  IndexCounter, MetaRow, CasePlate, NextProject, AmmanClock
- `src/data/projects.ts` — typed catalog (from PROJECT_CATALOG.md) + asset-manifest
  lookups; one canonical image per md5 frame; curated page exclusions encoded

## Asset pipeline (done)
`scripts/build-assets.mjs` → 151 images → responsive WebP (640/1280/2000) +
`src/data/asset-manifest.json` with dimensions. Videos compressed:
zad-loop 4.3MB / zad-full 18MB (click-to-play) / zad-detail 12MB / pulse 0.6MB.
Originals in `/1 /2 /3` untouched, gitignored.

## Build order
1. Motion core (tokens, lenis, dither, theme-scroll, reveals, snap, cursor) + unit
   tests for pure math (dither grid timing, snap gate, theme resolution)
2. Data layer + global chrome (header/footer/loader)
3. Home scenes 1–8
4. Case-study system + 6 hero pages, then strong tier + archive template
5. /work index + /about
6. QA loop (docs/QA_REPORT.md): typecheck, lint, vitest, build, Playwright
   (console-error zero-tolerance, journey reversibility, reduced-motion, mobile
   viewports 360–1920, keyboard, slow network)

## Risks & mitigations
- Low-res exports → editorial sizing rules in data layer (`maxDisplay` per asset);
  never upscale past intrinsic width.
- Heavy videos → poster-first, IntersectionObserver play/pause, `preload="none"`
  except hero loop.
- Arabic display fidelity → Readex Pro subset via next/font; `dir` handled per span.
- Route transitions in App Router → overlay-based dither wipe on `usePathname`
  change + scroll restoration manual (no Barba equivalent needed).
