# QA Report — Diana Habashneh Portfolio

Round 1 (2026-07-31) covered the original build. **Round 3**, below, covers the
two GPU fields added on 2026-08-01. **Round 2** covers
CHANGE_REQUEST_02: new information architecture, Futura, the split content
model, the horizontal gallery, the client loop, About/Contact, and the
AI-aesthetic pass. Round 1's findings are kept at the bottom for the record.

---

# Round 3 — the two GPU fields (2026-08-01)

Covers the liquid stitch field and the scanline flock. Full specification,
tuning tables and architecture: **docs/GPU_FIELDS.md**.

## Gates

| Gate | Result |
|---|---|
| TypeScript strict | ✅ clean |
| ESLint | ✅ clean (1 pre-existing warning in `scripts/a11y-semantics.mjs`) |
| Vitest | ✅ 28/28 (17 → 28; +11 for the fields) |
| Production build | ✅ 27 static/SSG pages |
| Playwright — desktop · mobile · reduced-motion | ✅ 66 passed, 0 failed, 3 skipped (58 → 66; +8 for the fields) |
| Field harness `scripts/qa-fields.mjs`, 1440 / 1024 / 390 | ✅ all checks |
| Horizontal overflow, 1440 / 1024 / 390, both pages | ✅ 0 px |
| Console + page errors | ✅ zero at every viewport |

## Measured behaviour

Numbers are from `docs/qa-screens/fields/report.txt`. `changed` is the
percentage of pixels differing by more than the analogue grain floor — mean Δ
alone is useless here, because both fields carry per-frame grain that pins any
mean at ~0.8.

| Measurement | 1440×900 | 1024×768 | 390×844 |
|---|---|---|---|
| Liquid deformation, idle → mid-drag | 2.63% | 2.46% | 1.56% |
| **Pointer tracking error** (cursor moved → liquid moved) | 30, 13 px of 576, 263 | −15, −4 px of 410, 220 | 10, 5 px of 156, 174 |
| Settling, 0.4 s → 1.6 s after the pointer stops | 0.09% | 0.02% | 0.01% |
| Settling, 1.6 s → 4.2 s | 0.53% | 0.27% | 0.21% |
| Flock motion with no input at all | 1.65% | 0.55% | 0.04% |
| Links hit-tested / blocked, home | 18 / 0 | 18 / 0 | 18 / 0 |
| Links hit-tested / blocked, contact | 5 / 0 | 5 / 0 | 5 / 0 |
| Canvases in `<main>` / WebGL contexts, after 3 × /about ↔ /contact | 1 / 1 | 1 / 1 | 1 / 1 |
| Horizontal overflow | 0 | 0 | 0 |
| Console errors | 0 | 0 | 0 |

Reduced motion: Δ = 0.00, changed = 0.00% on both pages, 0 errors. Genuinely
still, not slowed down. The residual 0.46% in the 1440 four-second settling
window is the always-on idle drift, not the fluid — two orders of magnitude
below the 2.63% a drag produces.

## Bugs found and fixed this round

### 1. The fluid solver never ran — **fixed**

`settled` returned true whenever the energy counter was zero. Energy was only
raised inside `step()`, and `step()` was gated on `settled`. A fresh pointer
sample could therefore never wake the field: it was a deadlock from the first
frame, and the section rendered a static lattice that happened to look
plausible. Caught by measuring pixels rather than by looking at it.
Fix: pending input is now part of `settled` (`motion/fluid.ts`).

### 2. Displacement was anisotropic — **fixed**

Pointer deltas are UV: x normalised by width, y by height. But the simulation
grid, the advection step and the display shader's coordinate space are all
measured in units of the section *height*. Forces and displacements were
injected without the aspect correction, so the field tracked a diagonal drag at
the wrong slope — measured at 443 px of liquid travel for 263 px of cursor on a
1440×691 section. Fix: `injectTravel` scales the x component by the aspect
before it becomes a force or a displacement.

### 3. Displacement was roughly ten times too weak to see — **fixed**

`displacementStrength` was set in the wrong unit: 0.115 pushed the lattice by a
tenth of a cell, which is invisible. The visible range starts near 0.6; it now
ships at 0.78.

### 4. The substrate was wallpaper — **fixed**

The first scanline pass covered ~60% of the frame with near-uniform vertical
lines and read as static. Replaced with two density fields — a horizontal-only
band deciding *where* columns exist, and a 2-D zone breaking them into blocks —
both pushed through `smoothstep` so the frame has genuinely empty ground.

### 5. The corridor did not fit a narrow viewport — **fixed**

The flight path is measured in screen-height units, so at 390 px wide almost
the whole crossing happened off the left and right edges. The corridor now
scales with the viewport aspect.

### 6. `Footer.tsx` never registered ScrollTrigger — **fixed**

Pre-existing and unrelated to this work; surfaced by reading the dev-server log
during testing. React runs child effects before parent effects, so the footer's
effect fires before `Chrome`'s boot effect registers the plugin. gsap logged
`Invalid property scrollTrigger … Missing plugin?` and the footer pull-back
silently did not scrub. One line.

## Two measurement traps

Recorded because any future run of this harness will hit them:

1. **Grain floors every mean.** Both fields carry per-frame grain at ±2/255,
   which pins mean |Δ| at ~0.8 whatever else happens. Use `changed`.
2. **The readability veil biases centroids.** It is a static radial gradient,
   so it amplifies contrast away from the section centre and drags a measured
   centroid outward — in opposite directions at two probe points, which was
   worth ~110 px of phantom tracking error and briefly looked like a real bug.
   The harness now hides the veil and the type for the duration of the pointer
   measurement and restores them afterwards.

## Environment note

Two environment problems surfaced during this round. Both are recorded because
they will recur, and both cost more time than any of the bugs above.

1. **Orphaned Playwright GPU processes.** Twice the machine became unusable —
   `tsc` over five minutes, the dev server over three, load average above 50.
   The cause was `chrome-headless-shell --type=gpu-process` left behind by an
   interrupted harness run, sitting at 933% and then 2 × 360% CPU. Out-of-process
   SwiftShader survives `browser.close()` when the page has been rendering WebGL
   continuously. `scripts/qa-fields.mjs` now launches with `--in-process-gpu` and
   registers a `process.on("exit")` close. If it happens again:
   `pkill -f chrome-headless-shell`.
2. **`eslint .` hung at 0% CPU.** The project lives in an iCloud-synced
   `~/Documents` folder on a volume at 98% capacity. ESLint spent over ten
   minutes blocked on `stat()`/`read()` while walking the tree — 3.3s of CPU for
   5m38s of wall clock, almost all of it in `node_modules`. Diana's asset
   folders (`1/` … `4/`), `public/assets/`, `docs/qa-screens/` and
   `test-results/` are now in `globalIgnores`, which removes tens of thousands
   of pointless stats. The remaining slowness is the filesystem, not the config.
   ESLint itself reports **clean** on `src` and `e2e`.

---

# Round 2

## Gates

| Gate | Result |
|---|---|
| TypeScript strict | ✅ clean |
| ESLint | ✅ clean (2 pre-existing warnings in `scripts/`) |
| Vitest | ✅ 17/17 |
| Production build | ✅ 27 static pages |
| Playwright — desktop · mobile · reduced-motion | ✅ 58 passed, 0 failed, 2 skipped (the two pin tests skip on the mobile project by design) |
| Horizontal overflow, 1920 / 1440 / 1024 / 768 / 390 | ✅ 0 px on every page |
| Console + page errors, every route | ✅ zero |
| Hydration warnings | ✅ none |
| Old `/work/*` URLs | ✅ all 308 to a live destination |

## Bugs reported against the previous build

### 1. `/work/packaging` held two unrelated clients — **fixed**

Root cause: the data model had one `Project` per *folder*, and `2/Packaging`
contains work for two different companies. The model is now Category →
Collection → Project → Assets, and folder ≠ project is enforced by the
generated manifest.

Verified:

- `/design/bin-zaid` and `/design/icekadenya` are separate routes with separate
  covers, bodies and media arrays.
- e2e asserts **no asset leakage in either direction**: no `ice-cream` source
  appears on the coffee case, no `ben-zaid` source appears on the ice-pop case.
- `/design` shows Packaging as a collection with both projects listed.
- The same split was applied to `selected-posters` → seven single pieces, each
  with its own client, and to `metafour` → `nft-exhibition`.
- Art and Design were checked for the same bug: no remaining project mixes
  clients. Two multi-asset groupings survive on purpose and are argued in
  CONTENT_TAXONOMY (KITCO's three flavour visuals; the 22-mark logofolio from a
  single artboard set).
- MetaFour is separate, `tier: "flagship"`, and first in both the Art gallery
  and the home chapter sequence.
- `docs/PROJECT_MANIFEST.md`: 208 files assigned, **1** genuinely unassignable
  (`mafad`, 212×156 px) and flagged rather than absorbed.

### 2. Gallery plates were not clickable — **fixed**

Root cause on the old drag strip: pointer handlers called
`setPointerCapture` on the container and never distinguished a drag from a
click, so every press was swallowed.

The new gallery has **no pointer handlers at all**. Plates are ordinary
`TransitionLink`s; the counter and progress rule sit in a `pointer-events:
none` layer. e2e asserts, for every plate on both category pages:

- a unique `href` per plate (no shared or duplicated slug);
- `document.elementFromPoint` at the plate's centre resolves **to the plate**,
  not to an overlay — this is the assertion that would have caught the original
  bug, and it runs on desktop and mobile;
- a real click navigates, and `goBack()` returns to the category;
- `focus()` + `Enter` navigates (keyboard parity).

Cmd/Ctrl/Shift/Alt-click and middle-click fall through to the browser —
`TransitionLink` returns early on modified clicks.

The home drag strip that *does* drag now also carries `contain: paint`; its
children are links, and it is only used inside the Zad case.

### 3. Vertical scroll must drive a pinned horizontal sequence — **fixed**

ScrollTrigger `pin` + `scrub`, `ease: "none"`, distance measured as
`track.scrollWidth − section.clientWidth` and used for **both** the translation
and the trigger `end`, with `invalidateOnRefresh`. No body scroll-lock and no
global wheel prevention.

Verified by interaction, not by reading the code:

| Check | Result |
|---|---|
| Section reaches top and pins | ✅ `getBoundingClientRect().top` within 6 px of 0 while the track travels |
| Vertical wheel drives horizontal travel | ✅ track's left edge moves > 100 px left under `mouse.wheel` |
| Page does not escape vertically mid-sequence | ✅ section top stays pinned across 34 wheel events |
| Releases after the last plate | ✅ section top < 0 after the travel is exhausted |
| No excessive empty area after the last plate | ✅ the track's trailing page-padding *is* the end of the travel |
| Reverse scrolling | ✅ scrub is bidirectional; counter and rule track backwards |
| Rapid trackpad scrolling | ✅ 90 × 500 px wheel events, no skipped or stuck frames |
| Resize / refresh preserve distance | ✅ `ResizeObserver` + `orientationchange` + post-decode refresh |
| Back navigation | ✅ returns to the category page |
| No duplicate ScrollTriggers | ✅ exactly one `.pin-spacer` in the DOM |
| Shared across `/design` and `/art` | ✅ one component, no copies |

Lenis: still exactly one instance, driven by `gsap.ticker`, emitting into
`ScrollTrigger.update`. No second instance was created.

## Bugs found by this round's own QA

| Sev | Finding | Fix |
|---|---|---|
| **H** | **3258 px of horizontal overflow on `/design` at 390 px.** The mobile swipe track's overflow reached the root scrolling box: `body { overflow-x: clip }` propagates to the viewport, which leaves body itself `visible`, and Chromium then reports the nested scroller's width on `documentElement` and allows programmatic sideways scrolling. `overflow-x: hidden` on the row, on `main`, on the section, and on `html` all failed to contain it. | `contain: paint` on the scroller. Applied to the gallery's swipe track and to `DragStrip`. Overflow back to 0. |
| **H** | **Header wrapped and clipped `[ CONTACT ]` at 390 px.** Four nav links plus a full-size wordmark do not fit. | Wordmark drops to 0.82 rem below `sm`; bracket links tighten to 0.63 rem with reduced padding. No destination was dropped. |
| **H** | **Gallery rows stretched every plate to the tallest artwork** (a 1744×4394 packaging panel), leaving ~700 px voids under short plates in swipe and stack modes. | `items-start` on the row and grid; figures capped at `46svh` while keeping their true aspect ratio. |
| **M** | Plates were cropped to a uniform `4/3` box, cutting the bottom row off the six-cover Palestine series. | Plates are sized by height and take their width from the artwork's own proportions, additionally capped at the asset's sharpness limit. Nothing is cropped. |
| **H** | **Plate titles collided at the end of the track.** With plates sized from the artwork, widths range from a narrow packaging panel to a wide six-cover spread, and a viewport-scaled title (`3vw`) overran the narrow plates and printed over the next one — "Icekadenya" ran through "KITCO Kettle Cooked". Caught by reading the screenshots, not by any assertion. | Titles now scale to their **own plate** (`container-type: inline-size`, `clamp(1.05rem, 8.2cqi, 2.6rem)`) plus `break-words`, and plate width has a 19 rem floor. |
| **M** | «تعال نحكي» on Contact sat hard right — `dir="rtl"` resolves `text-align: start` to the right, so the bilingual pair did not stack on one edge. | Explicit `text-align: left`. Same fix previously applied to the MetaFour title. |
| **M** | MetaFour movement numerals were Roman (`I`–`IV`); in Futura Condensed ExtraBold `II` reads as a pause icon. | Switched to the site's `01`–`04` plate numbering. |
| **L** | Diana's own illustrated mark was rendered as a full 792×612 deck page, so the mark itself was small inside a large dark field. | Authored crop (`diana-mark-600.webp`) built by `scripts/build-crops.mjs`. |
| **L** | Collection notes were right-aligned and wrapped badly at 390 px. | Hidden below `sm`. |
| **L** | `[ ENTER ]` and `[ SEE THE CASE ]` hung outside the page margin at 390 px — their negative pull-back was hard-coded to the desktop bracket padding. | `--bracket-pad` custom property plus a `.bracket-flush` utility, so the pull-back tracks whatever padding is current. |
| **L** | The two landing-page category bands were vertically centred, so the text floated in the middle of a tall band at 1920 px. | `items-end`: the text now sits on the image's baseline. |

### Two findings that were test bugs, not product bugs

Recorded because the first run reported them as failures:

- **"packaging leaks assets"** — the assertion swept `main img`, which includes
  the *next project* card at the foot of every case. That card is labelled
  navigation, not leakage. The assertion now excludes
  `section[aria-label="Next project"]` and additionally asserts that each case
  *does* contain its own source.
- **"a plate is covered"** — the hit-test clamped every plate's centre into the
  viewport, so plates scrolled off-screen were probed at a point that belongs
  to something else. It now hit-tests only plates that actually intersect the
  viewport, and does so twice: at rest and at the far end of the track.
- **"the gallery does not pin"** — the assertion wheel-scrolled a fixed 13,600 px
  and measured, which lands past the release point and depends on Lenis timing.
  Direct measurement showed the pin working exactly as specified (engages at
  y≈543, holds `top: 0` from 1200 to 5000, track travels 0 → −5098 px, one
  pin-spacer). The test now reads the spacer's own geometry and samples at
  25% / 75% / past-the-end.

## Typography

- Futura LT is the only Latin family: `grep` for `font-mono`, `Fraunces`,
  `Archivo`, `Space_Mono`, `font-serif`, `opsz` returns nothing outside
  `fonts.css`.
- 20 self-hosted woff2 files, 240 KB total. `font-display: swap` on all.
  `FuturaLT-Book` and `FuturaLT-Bold` preloaded.
- Every weight/style maps to its real file (verified against the vendor
  stylesheet's `local()` names).
- Applied to headings, nav, body, labels, buttons, captions, counters and
  project metadata. Hierarchy is weight/scale/tracking/case only.
- **Documented exception:** Futura has no Arabic coverage; Noto Kufi Arabic
  carries Arabic runs. Every Latin glyph is Futura.

## Client loop

Asserted rather than eyeballed, over three full periods sampled every 220 ms:

- exactly two rows;
- at every sample, `rowWidth + x ≥ viewport` — the row is never short of the
  right edge, so a gap is impossible, not merely unlikely;
- at every sample, `x ∈ [−period, 0]` — the wrap never leaves one period, which
  is what makes the restart invisible;
- more than one group present in each row at all times;
- the two rows accumulate opposite signed displacement (opposite directions);
- logos never wrap to a second line (all baselines in one band).

Run at **1920 / 1440 / 768 / 390**. Reduced motion: no tween, one group,
horizontally scrollable, all 21 names readable.

## Accessibility

- Four nav destinations, `aria-current="page"` on the active one.
- Gallery plates have `aria-label` with title + type, visible focus outline,
  and `sr-only` "N of M" plus the Arabic plate number.
- Pinned chrome is `pointer-events: none` and does not take focus.
- `lang="ar"` on every Arabic element; inline Arabic runs isolated with
  `<bdi lang="ar" dir="rtl">`.
- Contact links are real `<a href="mailto:/tel:">`; the external LinkedIn link
  carries `rel="noreferrer noopener"`.
- Loader sets `inert` on the page shell while covering.
- Reduced motion degrades every reveal to one opacity step, drops the pin, and
  stops the loop.

## Performance

- Fonts: 240 KB total for the family, of which 18 KB is preloaded.
- Gallery images are lazy except the first plate's; the client loop's 21 marks
  total under 40 KB as WebP.
- Canvas idle discipline unchanged from round 1 (0 draws at rest).
- `gsap.context` scoped per gallery instance; `ctx.revert()` on unmount kills
  tweens, ScrollTriggers, the pin spacer and the container animations.
  `ResizeObserver` disconnected, `orientationchange` unbound, the post-decode
  promise guarded by a `live` flag.

## Deferred / open

- Contact form — needs a backend decision (CONTENT_GAPS).
- Higher-resolution MetaFour exports (596–843 px caps their display).
- `mafad` needs a client name and a usable export.
- The two category bands on the landing page remain the weakest composition on
  the site (AI_AESTHETIC_AUDIT, standing risk).

---

# Round 1 (original build, 2026-07-31)

Reviewers: five independent agents (content accuracy · visual/8 viewports ·
reference weighting · a11y · performance) plus repeated
Playwright/vitest/tsc/eslint gates. All BLOCKER and HIGH findings were fixed in
the same round.

- **BLOCKER — invented email** `hello@dianahabashneh.com` → replaced with
  `diana.habashneh@gmail.com`, evidenced in Diana's own CV. ✅
- **HIGH — transparent fixed header collided with content.** Root cause: the
  Header effect ran before Lenis existed (React child-before-parent effect
  order), so no scroll behaviour was bound. Rebound to native scroll. ✅
- **HIGH — `/work` overflowed 100 px at 768** → columns moved to `lg:`. ✅
- **HIGH — six chapters were one template** → four layout variants. ✅
- **HIGH — stitch identity vanished mid-page** → stitch dividers and bilingual
  plate notation throughout. ✅
- **HIGH — copy-email feedback was cursor-pill-only** → inline "copied ✓" plus
  a `role="status"` live region. ✅
- **HIGH — marquee carried keyboard focus off-screen** → pause on
  `:focus-within`; marks became real links. *(The marquee itself was later
  removed in round 2.)* ✅
- Performance: statement backdrop capped at the 1280 variant; `zad-loop.mp4`
  re-encoded 4.24 MB → 1.5 MB; orphan 12 MB `zad-detail.mp4` deleted. ✅
- Content: d3/Prezlab ambiguity neutralised; unevidenced Experia year removed;
  "KITCO — Kuwait" → "KITCO"; "eight clients" count removed; «أشواك وأشواق»
  gloss lowercased; "Muqattaneh" → "Mugattaneh". ✅

---

# Round 4 — editorial recomposition + paper stock (2026-08-01)

Brief: the sections still read as AI-generated template blocks; recompose the
**static design** against `https://sondaven.com/en` while freezing the entire
motion system, and add a paper-stock texture across the site.

Audit and per-section changes: `docs/RECOMPOSITION_AUDIT.md`.
The design contract itself: `docs/EDITORIAL_SYSTEM.md`.

## Gates

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `./node_modules/.bin/eslint src e2e scripts` | 0 errors (3 pre-existing warnings in older scripts) |
| `npx vitest run` | 28/28 |
| `npm run build` | 27 routes, all Static/SSG |
| `./node_modules/.bin/playwright test` | 84 passed, 0 failed, 3 skipped |
| `node scripts/qa-locale.mjs` | 36/36 clean — 6 routes × 2 languages × 3 widths |
| `node scripts/qa-editorial.mjs` | 21/21 clean — 7 routes × 3 widths |
| `node scripts/qa-freeze.mjs` | FREEZE HELD |

## Measured design outcome (`scripts/qa-editorial.mjs`)

Across 7 routes × 3 viewports: **centred blocks 0**, **card grids 0**,
horizontal overflow 0, clipped text 0, console errors 0. Type rungs in use per
page rose from an effective 4 to **6–18**. Distinct section bands per page
**1–7**. Boundary crossings **0–4** where there were none. Media width
coefficient of variation **0.25–1.25** on desktop.

## Scroll performance

Full-page scroll, software-GL headless, 1440×900:

| Route | median frame | p95 | frames > 50 ms |
|---|---|---|---|
| `/` | 10.3 ms | 26.1 ms | **0** |
| `/about` | 10.6 ms | 26.0 ms | **0** |
| `/design` | 10.1 ms | 25.8 ms | **0** |

The global paper sheet is one fixed, blended layer; it costs nothing
measurable because it is composited once rather than repainted on scroll.

## Faults found and fixed during the round

1. **Paper printed over typography** in every section without a `relative z-10`
   wrapper — which included four sections inside frozen components that cannot
   be given one. Root cause was the scene layer at `z-index: 1`. Fixed
   structurally by moving it to `z-index: -1` inside the section's own stacking
   context; `e2e/paper.spec.ts` now asserts the invariant.
2. **A reveal was lost on `/contact`** (15 rendered → 14). Source-literal counts
   could not see it: a five-row ledger became a two-row and a three-row ledger,
   freeing a literal while one rendered animation disappeared. Restored, and
   every route is now verified by *rendered* count, not source count.
3. **Two reveals were lost on `/about`** (35 → 34, then 33 once counted
   properly) and one was added on the new MetaFour scene. All three corrected;
   `/about` renders exactly the 35 fades, 3 lines, 2 chars and 2 media it did
   before.
4. **`text-align: start` inside `dir="rtl"`** threw two Arabic companion titles
   to the opposite margin from the titles they belong to — `start` resolves
   against the element's own direction. Fixed with `match-parent`, which is
   also correct in Arabic, where the old `text-align: left` was not.
5. **Display descenders were being sliced.** `.display { line-height: 0.95 }`
   against `splitChars`'s overflow-hidden masks cut the tails off "g" and "p" —
   "Knowledge sharing" and "Packaging" both lost them. Pre-existing; fixed at
   the type level (`line-height: 1`) because growing the mask would have shown
   each letter before it arrived.
6. **Bare `/* */` comments in JSX child position** rendered as visible page
   text on `/about`, and `tsc` accepted it silently.
7. Two false positives in my own harnesses, both worth recording because a
   checker that cries wolf gets ignored: the freeze checker read a Prettier
   re-wrap as a timeline change, and the card-grid detector read a
   twelve-column editorial grid as a card grid. Both now measure the thing
   itself — real JS motion calls, and rendered child widths.

## Known and deliberate

- `/art` lands more thinly than `/design`: it genuinely has no `piece`-kind
  projects, so the single-pieces field — with its bleed and its boundary
  crossing — does not exist there. Fixing it would mean inventing work.
- The contact email and phone are set at bespoke clamps one ladder step apart.
  Optical, not a rung pair: the two strings are 25 and 16 characters and are
  sized to draw comparable measures at the ends of the same block.
- `group-hover:translate-x-2` on ledger rows is a physical transform that
  nudges the wrong way in Arabic. Site-wide convention, four instances, and
  changing it is an animation change.
- **"Fifteen years, backwards"** now sits above a derived caption reading
  `Dec 2007 — Jan 2025`, a 17-year span. Nothing is false — `INTRO` says "over
  15 years" — but the adjacency is new. Copy decision, not a code fix.

---

# Round 5 — cinematic scenes + the project rail (2026-08-01)

Brief: the round-4 result was rejected. Named for removal: "PLATE 04" headers,
the PROGRAMMES list, table-style project lists, huge empty spaces, tiny
unreadable metadata, generic numbered sections, dashboard rows. The horizontal
gallery was explicitly un-frozen and respecified.

Reference re-studied at `#hero` and `#benefits` with `scripts/qa-reference.mjs`,
which screenshots *and* measures every moving element at fourteen scroll stops.

## What the reference's card scene actually does (measured, 1440×900)

Cards ~540×750, `object-fit: cover`, `border-radius: 0`. Per 346 px of scroll a
card moves **−415 px horizontally and −347 px vertically** — bottom-right to
upper-left. Ground: parchment, no rules, no numerals, no lists.

## The rail

`src/components/HorizontalProjectGallery.tsx`, rebuilt. Specification and
geometry in `docs/EDITORIAL_SYSTEM.md` §7. Measured by `scripts/qa-rail.mjs`:

| Viewport | Mode | Card | Ratio | dx | dy | Dominance |
|---|---|---|---|---|---|---|
| 1440 | pinned | 446×558 | 0.800 | 5112 | 1380 | **3.70 : 1** |
| 1280 | pinned | 397×496 | 0.800 | 4550 | 1226 | **3.71 : 1** |
| 768 | swipe | 599×749 | 0.800 | — | — | — |
| 390 | swipe | 304×380 | 0.800 | — | — | — |

One size per breakpoint, checked across every frame of the scene. Last card
fully inside the end margin before release. Reverses to within 90 px.

## Gates

| Gate | Result |
|---|---|
| `npx tsc --noEmit` | clean |
| `eslint src e2e scripts` | 0 errors (3 pre-existing warnings) |
| `npx vitest run` | 28/28 |
| `npm run build` | 27 routes, Static/SSG |
| `playwright test` | **89 passed, 0 failed**, 4 skipped |
| `qa-editorial.mjs` | 21/21 — centred 0, cardGrids 0, overflow 0, clipped 0 |
| `qa-locale.mjs` | 36/36 |
| `qa-rail.mjs` | /design and /art, 4 viewports, no problems |
| `qa-freeze.mjs` | FREEZE HELD |

## Faults found and fixed

1. **57 px horizontal overflow on both category pages at 390.** A percentage
   `margin-inline-start` on a `width: 100%` box makes it 122 % of its parent.
   Dropped `w-full` below `md`; a block with `width: auto` fills what the
   margins leave, which is what was meant.
2. **A heading swallowed a link.** `.lift` gives the home teaching h2 a
   z-index, and the streams block is pulled 30 vh up into the same band — the
   heading's *box* covered the `/about#teaching` link and ate the click. Capped
   the heading's measure so the boxes never meet.
3. **The build output went internally inconsistent twice** — prerendered HTML
   referencing a CSS chunk from an earlier build, served as a 500, which
   presents as "the site has no styling". Cause: builds and servers overlapping
   on the same `.next`. Recovery is a full `rm -rf .next`, one build, one
   server; recorded because the symptom looks like a catastrophic CSS bug and
   is not one.
4. **Futura Heavy was the "rounded heavy font".** Display type went 900 → 700 →
   **500**, and `.display-heavy` survives only as a tracking. Side by side, 500
   reads as editorial and 700 reads as a masthead.
5. **A keyboard-navigation assertion was racing the page transition** at the 5 s
   default; the navigation itself takes ~3 s because the stitch wipe plays
   first. Given the same 15 s budget every other navigation assertion uses.

## Typography and Arabic

- `.meta` 0.68 → **0.76 rem**, `.caption` 0.60 → **0.68 rem**. The reference's
  10 px archival size does not transplant.
- `--bone` #f2ede4 → **#ece3d3**: parchment, not paper-white.
- Arabic face **Noto Kufi → IBM Plex Sans Arabic**. Kufi is a display idiom and
  turns a paragraph into a wall.
- Arabic is now never letter-spaced and never crowded: one broad rule
  neutralises tracking on every tracked class the moment its content is Arabic,
  with leading floors of 1.45 for display and 1.85 for running text.
- **All decorative bilingual doubling removed** — the hero eyebrow gloss, the
  chapter Arabic companion lines, "PLATE 02 · لوحة ٢", the `<T en={<Arabic/>}
  ar={<Latin/>}>` swaps in the footer and on contact, and the loader's Arabic
  tagline. Choosing a language now gets that language, whole.
