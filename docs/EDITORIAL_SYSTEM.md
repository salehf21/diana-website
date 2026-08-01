# The editorial system

The design contract for the whole site. Written after auditing
`https://sondaven.com/en` side by side with this site at 1440×900, 1280×800 and
390×844, and measuring the reference rather than describing it.

This document is **design only** with one recorded exception. The motion
system — Liquid, Logo Loop, the bird/Arabic-symbol flock, page transitions,
reveals, parallax — is frozen exactly as it is. The pinned project rail is the
exception: the client un-froze it and asked for it to be rebuilt, and §7 is that
rebuild. See §6 for the freeze and §7 for the rail.

---

## 1 · What the reference actually does

Measured, not remembered.

| | Son Daven (measured) | This site (before) |
|---|---|---|
| Grounds | **Two colours in 32,476px of page.** `#2C2824` dark (23 painted regions), `#A89474` sand (11). Zero gradients. | Two grounds, `--ink`/`--bone` — already right |
| Type ladder | **11 rungs**: 10 · 12 · 16 · 20 · 24 · 32 · 40 · 56 · 72 · 96 · 144 px. Span 14.4× | **4 rungs** in practice: 11.8px meta, 16px body, and 3 display sizes of which 2 were used everywhere |
| Display tracking | −0.064em, at *every* size | −0.02em |
| Archival size | 10px, +0.08em, used **242 times on one page** | 11.8px, +0.16em — loud enough that every label competed with body copy |
| Section padding | Varies by role; a movement break is 3× a continuation | `py-20`/`py-24`/`py-28`/`py-32` — effectively uniform |
| Boundaries | Panels **hang across** the join: a dark data card overlaps the bottom of a photograph and into the next section | Every section a closed rectangle, hard edge to hard edge |
| Placement | Off-grid, asymmetric, images bled off one edge, huge deliberate voids | Centred columns, `mx-auto max-w-4xl text-center`, equal margins |
| Rules | One hairline weight draws the entire grid. No boxes, no cards | Dashed stitch divider only |
| Controls | Thin outlined **circles** | Bracket pills everywhere |

The lesson is not the palette — ours is already close. It is **rung distance**,
**boundary crossing** and **placement**.

## 2 · The ladder

```
--display-xl  clamp(3.1rem, 12vw, 12rem)     once per page, at most
--display-l   clamp(2.4rem, 7.6vw, 7.5rem)
--display-m   clamp(1.85rem, 4.6vw, 4.25rem)
--display-s   clamp(1.35rem, 2.7vw, 2.5rem)   ← was missing
--display-xs  clamp(1.1rem, 1.8vw, 1.55rem)   ← was missing
--text-l      clamp(1.1rem, 1.5vw, 1.45rem)   ← was missing (the lede)
--text-m      1rem
--text-s      0.875rem
--meta-size   0.76rem    .meta
--meta-size-s 0.68rem    .caption
```

The two archival sizes were 0.68/0.6 and were raised. The reference runs its
equivalent at 10px and gets away with it because that size *is* its voice and
there is very little else on its pages; transplanted here it simply read as
unreadable, which the client said in those words.

**Rule: never set two adjacent rungs against each other in one composition.**
Pick rungs two or three apart. A page that uses xl, m and meta reads as edited;
a page that uses l, m and s reads as generated.

## 3 · Rhythm

```
--band-xl  clamp(7rem, 17vh, 13rem)     a movement break
--band-l   clamp(4.5rem, 10vh, 8rem)    a new subject
--band-m   clamp(2.75rem, 6vh, 4.5rem)  a continuation
--band-s   clamp(1.5rem, 3vh, 2.25rem)  a caption under its plate
--band-xs  clamp(0.75rem, 1.4vh, 1.1rem)
```

A section's top band and bottom band are **usually different**. Equal padding
top and bottom on every section is the loudest tell of a generated page.

## 4 · The grammar

Utilities in `globals.css`. Compose from these instead of inventing a new
centred column.

| Class | What it is | Use it for |
|---|---|---|
| `.bleed-s` `.bleed-e` `.bleed-x` | Negative page margin | An image that belongs to the page, not to a frame on it |
| `.lift` | Pulls a block up across the section above (`--lift`) | The single most important device — panels crossing joins |
| `.measure` / `.measure-tight` | 34rem / 26rem | So body copy is not always one width |
| `.caption` | 0.68rem archival | Under and inside figures |

**Retired, and deliberately so.** `.ledger` / `.ledger-row`, `.plate-no`,
`.rule-t` / `.rule-b` and `.stitch-divider` still exist in the stylesheet for
the two or three places that genuinely tabulate something (contact details are
a table; a project is not). They were the backbone of the previous round and
the client rejected exactly what they produce: *"branding/editorial table-style
project lists… generic numbered sections… dashboard/catalog-like rows."* A rule
drawn between two blocks is the cheapest possible substitute for composing
them, and a page ruled into strips reads as a spreadsheet however good the type
is. Reach for scale, placement and imagery instead.

`text-wrap: balance` is no longer on `.display`. An even rag is part of the
generated look; editorial headings break where the writer wants, and where a
particular heading needs a particular break the composition sets a measure in
`ch` — a decision rather than an algorithm.

There is deliberately **no circular-button utility**, though the reference uses
one everywhere. This site already has a control shape of its own — the bracket
link — and it is Diana's. Taking the reference's composition is the brief;
taking its buttons would be taking its brand.

## 5 · Paper stock

Two generated tiles, `scripts/build-paper.mjs` → `public/assets/paper/`.

- **fiber-a** 900×900, **fiber-b** 1150×1150. Different periods on purpose:
  overlaid they repeat together only every 10,350px, so the lattice is never
  findable. One tile alone always shows its grid.
- Built from cellulose fibres (curved strands deposited with wrap-around
  coordinates — seamlessness is structural, verified: seam Δ 11.3 vs interior
  Δ 11.0), plus low-frequency **formation** cloudiness, plus fine **tooth**.
  Tooth alone would be digital noise; the fibres are what make it paper.

| Layer | Where | Strength | Blend |
|---|---|---|---|
| Global sheet | one fixed layer, `layout.tsx` | 3.5% | soft-light |
| Scene | `[data-bg]::after` | 7.5% dark / 4.6% light | soft-light / multiply |
| `.paper-quiet` | large empty grounds | 13% | ” |
| `.paper-hushed` | dense reading passages | 3.5% | ” |
| `.paper-ink` | **selected** plates only | 16% | multiply |

The scene layer sits at **`z-index: -1`** inside the section's own stacking
context (`isolation: isolate`). Paint order inside a stacking context runs
background → negative-z → in-flow content → positive-z, so a negative layer is
above the ground and beneath every word on it, with no cooperation required
from the markup. That matters: half the `[data-bg]` sections on this site live
in frozen components — the logo loop, the chapters, the footer, the horizontal
gallery — and cannot be given a `relative z-10` wrapper. The first draft used
`z-index: 1` and required exactly that wrapper; those four sections printed
fibre over their type until a review caught it. `e2e/paper.spec.ts` now asserts
the invariant directly.

`prefers-contrast: more` removes the stock entirely.

Never: animate it, put it on every image, raise it until it reads as dirt.

## 6 · The freeze

Frozen — **do not edit**:

```
src/motion/**                       every file
src/components/StitchFluidField.tsx      Liquid
src/components/ScanlineFlockBackground.tsx  bird/Arabic flock
src/components/PageFlock.tsx             flock placement presets
src/components/ClientLoop.tsx            logo loop
src/components/Chrome.tsx  TransitionLink.tsx  DragStrip.tsx
src/components/HeroStitch.tsx  Media.tsx  case/CaseVideo.tsx
```

Two files left this list, both deliberately and both recorded in
`scripts/qa-freeze.mjs`:

- **`HorizontalProjectGallery.tsx`** — the client un-froze it: *"the horizontal
  project gallery is the only exception because its current layout and scrolling
  behavior are broken and must be rebuilt."* Rebuilt to the specification in §7.
- **`Loader.tsx`** — its Arabic tagline rendered beside the Latin wordmark in
  every session, which made the first frame of the site a bilingual collage in a
  build where the reader has chosen one language. Content change only; it is now
  checked by timeline and hook census rather than by bytes.

Where animation and layout share a file (`Footer.tsx`), only the markup
**inside** the animated wrapper may be recomposed. The `useEffect`, the tween,
its targets, easing, duration, scrub and ScrollTrigger config are untouchable,
and the ref'd element must keep its ref and its identity.

`data-reveal`, `data-parallax`, `data-highlight`, `data-snap`, `data-cursor`,
`data-bg` and `data-theme-watch` are **animation attributes**. They may move
with the element they annotate; they may not be added, removed or retargeted.

---

## 7 · The project rail

`src/components/HorizontalProjectGallery.tsx`. Measured against the reference's
own card scene at 1440×900 (`scripts/qa-reference.mjs`), which runs cards of
~540×750 at `object-fit: cover` and zero radius, travelling −415 px horizontally
for every −347 px of rise.

**Scroll.** The section enters on ordinary vertical scroll, pins at `100svh`,
and vertical scroll progress scrubs the rail. There is no wheel interception and
no nested scroller, so trackpad, wheel, keyboard and screen reader all behave as
they do everywhere else, and reversing simply plays the scrub backwards. The pin
releases once the last card is fully inside the end margin — the release point
is derived from that condition, not from a guessed distance.

**Trajectory.** Cards arrive from the bottom-right, travel left, and rise as
they go. Two mechanisms, composed:

- a *stair* — each card sits `0.2 × cardHeight` lower than the one before it, so
  even a still frame reads as a diagonal rather than a shelf;
- the rail itself translating from `(vw + gap, 0.52 vh)` to
  `(vw − pad − cardW − (n−1)·step, 0.08 vh − (n−1)·stair)`.

Measured at 1440: **dx 5112 px, dy 1380 px — 3.7 : 1 horizontal dominance.**
Every number is recomputed from the live card and viewport on each
`ScrollTrigger.refresh`, so nothing is hard-coded to a breakpoint.

**One frame.** Every card is the same size at a given breakpoint —
`clamp(16rem, 31vw, 29rem)` on desktop, `78vw` below `lg`, always **4:5
portrait**, always `object-fit: cover`. Measured: 446×558 at 1440, 397×496 at
1280, 599×749 at 768, 304×380 at 390 — one size per breakpoint, ratio 0.800.
The previous version scaled plates by "tier", which editorialises the work
before the visitor has seen any of it. Per-image cropping is controlled by an
optional `focus` on `ProjectMedia`, not by changing the frame.

**Card.** Picture, title bottom-start, discipline and year at caption size, and
a thin circular ring with a plus at bottom-end. No radius, no shadow, no border,
no hover glow, no description, no tags, no button. The whole card is the link.

The one addition to the reference's recipe is a caption bed: a short gradient
across the bottom 38 % of the frame. The reference can set white type straight
onto its photographs because every one of them is a dim interior; this portfolio
puts rust prints next to packshots photographed on white, where bone type is
invisible and a text shadow does not carry it.

**Below `lg`** the rail is an ordinary snap scroller — no pin, no trap.
**Reduced motion** is a plain two-column stack. Every project is reachable at
the same href in all three modes.
