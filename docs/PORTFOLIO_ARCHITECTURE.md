# Portfolio Architecture

> **Superseded in part by docs/CHANGE_REQUEST_02.md** (2026-07-31, round 2):
> the `/work` routes described below no longer exist, and the type stack is
> now licensed Futura LT only. Read this document as the record of round 1.

## Routes
- `/` — cinematic home (the exhibition)
- `/work` — full archive index (all 13 catalog entries + archive rows)
- `/work/[slug]` — art-directed case studies (6 hero + 6 strong; archive rows link to
  a compact template)
- `/about` — Diana, positioning, disciplines, timeline, collective, contact block
- Contact = footer sequence on every page (no dead page)

## Home — scene by scene
1. **Loader** — bone ground, tatreez dither grid assembling the wordmark "Diana
   Habashneh" cell by cell; mono percent from real preload (hero images + fonts);
   wipe-out docks the wordmark into the header (Flip).
2. **Hero** — NOT headline-over-image. An authored sequence: oversized two-line
   name/discipline type («artist & designer» + Arabic accent «فن · تصميم») with
   odometer-style year digits; behind it the Zad loop video reveals through a
   dither mask; scroll scrubs the video mask wider as the type shears apart
   (SD parallax-h1). Meta row: `( Amman )` · Amman clock · scroll hint.
3. **Statement** — scrub-highlighted positioning line (from Art.docx) on dark;
   chars fade 0.1→1 (SD data-highlight).
4. **Selected works** — 6 full-screen chapters (catalog 01–06), each with its own
   scene: alternating dark (art) / light (design) environments, per-element theme
   switching; big index `01/06`, project title + Arabic title, masked media with
   parallax, one signature interaction each (see case-study rhythms); soft snap.
5. **Campaign strip** — KITCO trio + packaging as a draggable strip with cursor
   "drag" pill; free momentum (Swiper-like via Lenis-independent drag).
6. **Logofolio moment** — dark; 22 white marks in a two-row marquee whose speed
   follows scroll velocity; hover pauses a mark and shows its name in mono.
7. **About teaser** — light; portrait-free (no portrait asset exists): the
   statement + discipline list with bracket links `[ about me ]`.
8. **Closing / contact** — footer camera pull-back (scale 2→1): huge «تعال نحكي /
   Let's talk», email bracket-link with "Copied" cursor pill, socials, Amman clock.

## Case-study rhythms (each hero page is authored, same system)
- **It Grows Within** — dark→light arc following the process: research (book/photo
  pairs) → motif grids (Illustrator screenshots as pinned "design system" moment) →
  stamp/print diptychs → stitching macro (full-bleed) → the clothespin monument as
  a full-screen finale with slow scale settle. Stitch-grid dividers.
- **Zad** — video hero (zad-loop, click for zad-full); bilingual wall-title set as
  display type «شو بحكي عنّا أكلنا؟»; field-research horizontal drag strip (Wadi
  Rum); station still-lifes as editorial stack; interactive-board macro; closing
  campfire full-bleed.
- **All That Pulse** — near-black scene; the quote as scrub-highlighted text; the
  5 s vertical clip inset like a gallery monitor; visitor-embrace photo full-bleed;
  poster as evidence block. Copy notes sound as material.
- **Palestine Books** — light; six covers as a 2×3 reveal grid → each cover
  full-screen on click (dither swap); stitch-field detail crops as parallax bands.
- **Horan's Eagle** — charcoal; pages presented as large plates with crimson
  accent pulls; tatreez-border detail crops between plates.
- **MetaFour** — cluster page: identity → posters (glitch aesthetics allowed to
  clash deliberately) → NFT exhibition chapter with «أشواك وأشواق» card.
- Strong-tier pages: 2–4 plates + meta + description, same components, less scenes.
- Every case study: meta row (ROLE / CONTEXT / YEAR — only evidenced fields),
  prev/next-project transition (SD next-nav card + dither).

## Global systems
- Header: wordmark (docked from loader), `work / about` bracket-links, theme-aware
  via scroll-driven per-element switching; hides on scroll-down.
- Cursor pills: `view` (chapter media), `drag` (strips), `copied` (email).
- Index counters auto-numbered `01…`; section chips `wrk/03` in mono.
- One wipe language: tatreez dither grid = loader exit = route transition = hero
  media reveals.
- Arabic: display accents + project titles (Readex Pro), `dir="rtl"` spans, never
  machine-translated body copy — English body, Arabic where Diana's material is
  Arabic.
- Reduced motion: discrete states, no scrub scenes, no autoplay video (poster
  frames), full content parity. Mobile <1024: native-feel scroll, no snap, no
  magnetic, dither + reveals kept.
