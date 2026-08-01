# Motion System

Son Daven is the dominant reference (65%): cinematic pacing, pinned sequences,
masked reveals, scroll-controlled transformation, continuity between sections.
Olha supplies the restraint (35%): nothing moves that is not saying something.

**The rule every entry below has to pass.** An animation stays only if it
answers one of: what does it *reveal*, what *relationship* does it explain, how
does it *guide*, or how does it express *this project's* identity. The table
names the answer for each. Effects that could not answer were cut — see
docs/AI_AESTHETIC_AUDIT.md.

Tokens live in `src/motion/tokens.ts`. Lenis is a singleton driven by
`gsap.ticker`; it emits into `ScrollTrigger.update`. There is exactly one Lenis
instance and one scroller for the whole site.

---

## 1. Loader → hero handoff

| | |
|---|---|
| **Answers** | Reveals the rendering language the whole site is built from. |
| **Trigger** | Boot. Real progress: fonts ready + motif bitmap + hero image. |
| **Stages** | Bone stitch field pre-covers the page → progress counts → wipe opens downward while the hero begins stitching underneath (`introDone` fires at wipe *start*, not end, so there is no dead frame). |
| **Duration** | ~1.5 s wipe; 6 s hard fallback; short version on return visits (sessionStorage). |
| **Easing** | `power3.inOut` |
| **Layering** | `--z-loader` above `--z-wipe` above chrome. Page shell is `inert` while covered. |
| **Desktop / mobile** | Identical; cell size scales with viewport. |
| **Reduced motion** | Discrete: field clears in one 0.3 s opacity step. |
| **Fallback** | If the motif bitmap fails to load, the wipe runs on a plain diagonal order. |
| **Component** | `components/Loader.tsx`, `motion/stitch.ts` |

## 2. Hero stitch raster

| | |
|---|---|
| **Answers** | Expresses Diana's identity directly — the reveal order is sampled from her own tatreez horse motif, and the image resolving from stitch to photograph *is* what her practice does. |
| **Trigger** | `introDone`, then scroll progress 0 → 1 over the hero. |
| **Stages** | Luminance → X-stitch cell scale; cells resolve toward the photograph as you scroll. |
| **Distance** | One viewport height. |
| **Easing** | `none` (scrubbed) |
| **Layering** | Single `<canvas>` under a gradient scrim under the type. Never per-cell DOM. |
| **Desktop / mobile** | Cell size 14 px desktop, 18 px mobile; DPR capped at 2. |
| **Reduced motion** | Renders the resolved photograph, no scrub. |
| **Fallback** | No 2D context → the photograph is shown directly. |
| **Component** | `components/HeroStitch.tsx` |

## 3. Route transition wipe

| | |
|---|---|
| **Answers** | Guides: it covers the seam between pages so navigation reads as one continuous surface rather than a reload. |
| **Trigger** | `TransitionLink` click (modified clicks fall through to the browser). |
| **Stages** | Wipe covers → `router.push` → new page mounts → scroll to 0, `ScrollTrigger.refresh()` → wipe opens → focus moves to `#main`. |
| **Duration** | 0.6 s cover, 0.8 s reveal. |
| **Easing** | `power3.inOut` |
| **Back/forward** | `popstate` uses `instantCover()` — no double animation. |
| **Reduced motion** | Cross-fade instead of a wipe. |
| **Component** | `motion/transitions.ts` |

## 4. Pinned horizontal gallery — **the centrepiece**

| | |
|---|---|
| **Answers** | Reveals the extent and sequence of a category, and the counter tells you where you are in it. |
| **Trigger** | `section`, `start: "top top"` |
| **Stages** | Section pins → vertical scroll translates the track left → releases when the last plate is flush with the right margin. |
| **Distance** | `track.scrollWidth − section.clientWidth`, measured, used for both `x` and `end`. Never hard-coded. |
| **Easing** | `none`, `scrub: 0.6` |
| **Layering** | Plates in the track; counter + progress rule in a `pointer-events: none` layer above. Nothing is ever painted over a link. |
| **Re-measure** | `invalidateOnRefresh: true`, plus explicit `ScrollTrigger.refresh()` after image `decode()` and `document.fonts.ready`, on `ResizeObserver`, and on `orientationchange`. |
| **Desktop** | Pinned, `anticipatePin: 1`. |
| **Mobile (<1024)** | No pin. Native horizontal scroll, `scroll-snap-type: x mandatory`, `overscroll-behavior-x: contain`. Every plate tappable; no scroll trap. |
| **Reduced motion** | Two-column vertical stack, all projects reachable. |
| **Cleanup** | `gsap.context(...)` scoped to the section; `ctx.revert()` on unmount kills tweens, triggers and the pin spacer. |
| **Component** | `components/HorizontalProjectGallery.tsx` |

### 4b. Plate depth parallax

| | |
|---|---|
| **Answers** | Explains a relationship: the image drifts against its own frame, so the track reads as planes at different depths rather than a flat strip. |
| **Trigger** | Per plate, `containerAnimation` bound to the master tween, `start: "left right"` → `end: "right left"`. |
| **Stages** | `xPercent −6 → 6`, scrubbed. |
| **Easing** | `none` |
| **Mobile / reduced motion** | Absent (the pinned mode does not run). |

## 5. Client loop

| | |
|---|---|
| **Answers** | Reveals the scale of the client list — a static grid of 21 marks reads as a logo wall; a slow contra-rotating pair reads as an archive that continues past the edge. |
| **Trigger** | Built after fonts + image decode; rebuilt on width resize. |
| **Stages** | Row A travels left, row B right, both at 34 px/s so the visual speed matches regardless of row width. |
| **Period** | `group.offsetWidth` (the gap is the group's own trailing padding). `x` is wrapped into `[−period, 0)` by a GSAP `modifiers` function. |
| **Easing** | `none`, `repeat: -1` |
| **Mobile** | Same loop; below `lg` the row is also natively scrollable. |
| **Reduced motion** | No tween. One group, horizontally scrollable, all names readable. |
| **Component** | `components/ClientLoop.tsx` |

## 6. Reveal vocabulary

Four verbs, nothing else. Every one plays **once** — reveals do not un-build.

| Attribute | Motion | Answers |
|---|---|---|
| `data-reveal="chars"` | centre-out masked letter rise, 0.02 s stagger | reveals a section title arriving |
| `data-reveal="lines"` | masked line rise, 0.08 s stagger | reveals reading order in a paragraph |
| `data-reveal="media"` | container `clip-path` opens while the inner image settles from 1.18 | reveals an image as a framed object, not a fade |
| `data-reveal="fade"` | 28 px rise + opacity | small UI only |

`data-highlight` scrubs statement text from 0.15 → 1 opacity across its own
scroll span: it paces the reading rather than decorating it.

**Reduced motion:** all four collapse to a single 0.3 s opacity step. No splits,
no parallax, no scrubs. `motion/reveals.ts`.

## 7. Per-element theme switching

| | |
|---|---|
| **Answers** | Guides: chrome stays legible as the page crosses between dark and light scenes, so the reader never loses the navigation. |
| **Trigger** | Each `[data-theme-watch]` element against each `[data-bg]` section at its own midline. |
| **Stages** | `.on-dark` / `.on-light` swap; 0.35 s colour transition. |
| **Component** | `motion/theme-scroll.ts` |

## 8. Header

Scrims (backdrop-blur + scene tint) past 80 px; hides on scroll-down past
140 px, returns on scroll-up; ignores deltas under 40 px. Bound to **native
window scroll**, not Lenis — the Header effect runs before Chrome creates the
Lenis instance (React runs child effects first), and Lenis mirrors its position
into `window.scrollY` every frame anyway. `components/Header.tsx`.

## 9. Footer pull-back

Content scales 1.6 → 1 scrubbed across the footer's entry. Desktop only, and
only above the motion breakpoint. Answers: it closes the page like a camera
pulling back, which is the one place a purely cinematic gesture earns its place.

## 10. Cursor

A single pill that reads `view` / `drag` / `copied` from `data-cursor`, moved
with `gsap.quickTo`. It is a label, not a trail: no particles, no lag ghost.
Absent on touch and under reduced motion. `motion/cursor.ts`.

## 11. What was deliberately not built

- No cursor trails, blobs, floating shapes or particle fields.
- No scroll-triggered counters or odometers (nothing on this site is a metric).
- No word-by-word confetti — `chars` is reserved for titles, `lines` for prose.
- No parallax on anything that is not inside an `overflow: hidden` frame.
- No second horizontal device on the landing page: the category pages own the
  horizontal gallery, and repeating it at home would make it a mannerism.

## 12. The two GPU fields (added 2026-08-01)

Both are real-time WebGL2 and both are documented in full, with their tuning
tables, in **docs/GPU_FIELDS.md**. Summarised here so this file stays the index
of every moving thing on the site.

### 12a. Liquid stitch field — home statement

| | |
|---|---|
| Trigger | Section enters the viewport (IntersectionObserver, 160px margin) |
| Stages | Diagonal stitch-order reveal 0→1 over 1.5s · then always-on idle drift · pointer drives a fluid solver on top |
| Duration / easing | Intro 1.5s `power2.out`; the fluid itself has no timeline — it is a simulation with 0.9/s velocity and 1.35/s trail dissipation |
| Layering | Canvas z-0, veil above it, type at z-10. Canvas is `pointer-events: none` |
| Desktop | Full solver: 128² sim, 18 pressure iterations, DPR 1.75 |
| Mobile | Flow-map tier: 64² sim, no pressure projection, DPR 1.25. Touch listeners passive so a finger can drag the liquid *and* scroll |
| Reduced motion | `paintStaticStitchField` — one 2D-canvas frame of the same lattice |
| Fallback | Same static painter when WebGL2 or float render targets are missing |
| Component | `components/StitchFluidField.tsx` → `motion/stitch-fluid.ts` + `motion/fluid.ts` |

**Answers:** it expresses the project's identity. The X is this site's own
rendering mark — the loader wipe, the route transition and the hero photograph
are all drawn as cross-stitches — and the sentence it sits behind is about
thread and iron. The pointer pulls the thread. Used exactly once.

### 12b. Scanline flock — contact

| | |
|---|---|
| Trigger | Section enters the viewport |
| Stages | Forms assemble out of scanlines on entry (2.1s `power2.out` gating the column survival threshold), hold across the foreground, dissolve into the distance |
| Duration / easing | 26s crossing for the nearest instances, `ease: none` — it is a loop, not a timeline |
| Layering | Canvas z-0, left-weighted veil above, content z-10 |
| Desktop | 92 birds, 22 Arabic fragments, 208-column substrate, DPR 1.75 |
| Mobile | 30 / 9, 72% substrate, DPR 1.5; the corridor scales with viewport aspect so the crossing stays visible in a narrow frame |
| Reduced motion | `paintStaticFlock` — the substrate plus a frozen flock, one frame |
| Fallback | Same static painter with no WebGL2 |
| Component | `components/ScanlineFlockBackground.tsx` → `motion/scanline-flock.ts` + `motion/glyph-atlas.ts` |

**Answers:** it explains a relationship. Contact is the one page about
departure and arrival — a city, a clock, an address — and the scene is a
migration crossing it. The Arabic fragments are the same visual language
travelling in the same space, which is the bilingual claim the whole site makes,
made spatial. Used exactly once.

### Both fields

- Attached to `gsap.ticker`, never their own RAF. Detached entirely when
  off-screen, so an unseen field costs nothing.
- One `getBoundingClientRect` per frame covers scroll, resize, orientation and
  route transitions together.
- No second Lenis instance, no `normalizeScroll`, no wheel interception.
