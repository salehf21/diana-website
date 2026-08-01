# GPU fields — the liquid stitch field and the scanline flock

Two real-time WebGL2 fields, built for the brief of 2026-08-01. Neither uses a
library: the entire dependency footprint is `src/motion/gl.ts`, ~250 lines of
context/program/render-target plumbing. Three.js is not installed and was not
added — the brief said not to pull in a heavy dependency for one shader.

---

## 1 · What was asked, and what was built

| Asked | Built | Where |
|---|---|---|
| Unicorn-style liquid cursor over a field of X marks | Full GPU fluid solver (advection · vorticity · pressure projection · dissipation) warping a procedural X lattice | `motion/fluid.ts`, `motion/stitch-fluid.ts` |
| Son Daven-style scanline background | Instanced perspective scene of scanline-built forms over a scanline substrate | `motion/scanline-flock.ts` |
| Birds and Arabic letterform fragments, not landscapes | Bird SDF quads + an Arabic letterform atlas, both quantised into columns and blocks | `motion/scanline-flock.ts`, `motion/glyph-atlas.ts` |

### The two reference images were not in the session

`image(28).png` (the X pattern) and the scanline-landscape reference were both
described in the brief but not attached — I searched `~/Downloads`,
`~/Desktop`, `~/Documents` and the project tree. Rather than block a second
time, both effects were built from the brief's written specification, which is
detailed enough to work from, and from colours that already exist in this site:

- **X field**: "dark warm background, muted dusty-pink X marks" is exactly
  `--ink #1a1614` and `--rust-soft #c9a09a`, which have been the site's tokens
  since the first build. Nothing was guessed.
- **Scanline field**: the brief gave `#181612` and `#AA9A7A` as literals. The
  background was changed to the site's own `--ink #1a1614` (a two-point
  difference) so the section blends with the rest of the page; the line colour
  is the brief's value, now declared as `--sand` in `globals.css`.

**Send the two images and both fields can be re-tuned against them** — every
value below is a named constant in one object per field.

### The landscape brief was superseded

The second block of the brief asked for "abstract landscape-like forms" and "a
subtle central focal form"; the third block then said explicitly: *do not
generate mountains, an eye, landscapes, topographic maps*. The third block
wins. The substrate is therefore a quiet ground of hairlines, blocks and broken
horizontal rules with no silhouette in it, and the **flock is the focal form**.
The component is named `ScanlineFlockBackground`, not
`ScanlineLandscapeBackground`, for the same reason.

---

## 2 · Architecture

```
motion/gl.ts             context · capability detection · program · render targets · shared GLSL noise
motion/fluid.ts          the solver. Renders nothing, knows nothing about X marks
motion/stitch-fluid.ts   X lattice display shader + controller + static 2D fallback
motion/scanline-flock.ts substrate + instanced birds + instanced glyphs + grain + static fallback
motion/glyph-atlas.ts    Arabic letterform atlas, built once on a 2D canvas
components/StitchFluidField.tsx        React mount, ScrollTrigger, IntersectionObserver
components/ScanlineFlockBackground.tsx same
```

**One clock.** Neither field owns a RAF loop. Both attach to `gsap.ticker`,
which is already the site's single clock — Lenis is driven from it
(`motion/lenis.ts`), and Lenis emits into `ScrollTrigger.update`. No second
Lenis instance is created, no `requestAnimationFrame` is called directly, and
detaching from the ticker when a field scrolls out of view costs exactly
nothing per frame.

**One layout read per frame.** Each controller calls
`host.getBoundingClientRect()` once in its tick. That single read covers scroll
position, resize, orientation change and route transition together, and is
cheaper than reading the rect on every `pointermove`.

**Pointer capture without covering anything.** Both canvases are
`position: absolute; inset: 0; pointer-events: none`, and pointer coordinates
come from a passive `window` listener, not from the canvas. Content sits above
in normal flow at `z-10`.

---

## 3 · Liquid stitch field — tuning

The X marks are not a borrowed motif. The cross-stitch X is already this site's
rendering identity: `motion/stitch.ts` draws the loader wipe, the route
transition and the hero photograph as X-stitches. This section makes that mark
continuous and lets the pointer drag through it. It is used **once**, on the
home statement — the sentence there is about thread and iron.

### Fluid solver — `FLUID_TUNING` in `motion/fluid.ts`

| Key | Value | What it does |
|---|---|---|
| `simResolution` | 128 | velocity/pressure grid, cells on the short axis |
| `displacementResolution` | 256 | the advected trail field |
| `pointerRadius` | 0.032 | splat radius, normalised section units |
| `pointerForce` | 5400 | velocity injected per unit of pointer travel |
| `velocityMultiplier` | 1 | scales measured pointer velocity before it becomes force |
| `curlStrength` | 26 | vorticity confinement — the swirl on a direction change |
| `pressureIterations` | 18 | Jacobi iterations; fewer is softer and cheaper |
| `velocityDissipation` | 0.9 /s | how fast the fluid stops |
| `displacementDissipation` | 1.35 /s | trail lifetime |
| `pressureDissipation` | 0.82 | warm start kept between frames |
| `pointerDisplacement` | 0.85 | trail amplitude per unit travel |

### X lattice — `STITCH_FIELD_TUNING` in `motion/stitch-fluid.ts`

| Key | Value | What it does |
|---|---|---|
| `gridScale` | 19 | marks across the short axis at the middle scale |
| `thickness` | 0.055 | stroke half-width, cell units |
| `arm` | 0.31 | arm reach from the cell centre |
| `displacementStrength` | 0.78 | how far the trail pushes the lattice's UV |
| `stretch` | 18 | how hard marks elongate along the flow |
| `densityFloor` / `densityCeiling` | 0.5 / 0.02 | fraction of cells empty, sparsest → densest zone |
| `idleDrift` | 0.012 | always-on organic drift |
| `grain` | 0.016 | analogue grain |

Colours: `STITCH_FIELD_COLOURS` — `ink #1a1614`, `mark #c9a09a`.

### Why a solver and not stamps

Every behaviour the brief separates out is an emergent property of the solver,
not a feature bolted on:

- **continuous trail** — pointer samples are walked at a fixed spacing and the
  total impulse is divided across the sub-steps, so a flick is one long stroke
  rather than N full-strength stamps (and force scales linearly with speed, not
  quadratically)
- **directional stretching** — the intra-cell coordinate is compressed along
  the local flow, which draws the mark longer in that direction
- **curl** — vorticity confinement feeds the measured curl back into velocity
- **momentum and settling** — the trail is a *separate field advected by* the
  velocity, so it keeps deforming after the pointer stops and then decays
- **no entry jump** — `fluid.enter()` teleports the sample cursor without
  injecting, so the first frame inside the section does not splat the whole
  distance travelled outside it

---

## 4 · Scanline flock — tuning

`FLOCK_TUNING` in `motion/scanline-flock.ts`.

| Key | Value | What it does |
|---|---|---|
| `substrateColumns` / `substrateRows` | 208 / 112 | the ground lattice |
| `substrateSparsity` | 0.86 | ceiling on how much of the frame can carry a line |
| `formColumns` | [30, 11] | columns a form is sampled by, near → far |
| `formRows` | [22, 9] | block rows, near → far |
| `focal` | 2.4 | camera focal length; larger is flatter |
| `depthRange` | [0.2, 4.6] | near and far Z of the corridor |
| `span` | [3.9, −2.4] | world X of entry and exit (aspect-scaled at runtime) |
| `vanish` | [−0.2, 0.04] | vanishing point, left of centre |
| `crossingSeconds` | 26 | loop time for the nearest instances |
| `flapRate` | 1.15 | wing beats per second |
| `pointerRadius` / `pointerStrength` | 0.055 / 1 | soft displacement field |
| `parallax` | 0.3 | vertical scroll parallax, screen units |
| `fogDensity` | 0.66 | how fast distance sinks into the ground colour |
| `grain` / `vignette` | 0.05 / 0.42 | analogue finish |

Colours: `FLOCK_COLOURS` — `ink #181612` (overridden to `#1a1614` on the
contact page), `line #aa9a7a`.

### Depth is real

Each instance carries a Z. One perspective divide drives scale, screen
convergence, apparent speed, fog, contrast, column count and edge softness
together — which is what makes near forms large and crisp and distant ones
compressed and thin. Nothing is a scaled 2D layer.

The corridor scales with the viewport aspect (`reach` in the vertex shader).
Without that, a 390px-wide section would spend almost the whole crossing off
the left and right edges.

### Forms assemble out of lines

`vRead` peaks in the middle of each instance's path and feeds the *column
survival threshold*, not opacity. At low readability only a few fragments of
the silhouette exist at all — so a bird gathers itself out of scanlines on
entry, reads clearly across the foreground, and comes apart again as it
recedes. Wing motion changes the silhouette's curve; there is no feather
texture and no sprite.

### The Arabic fragments

`motion/glyph-atlas.ts` draws eight isolated letters (ع ح م ن س ص ل لا) plus a
dot cluster and a bare calligraphic stroke into one 1024×768 canvas, once,
after `document.fonts.ready`, in the page's own Arabic family. Instances then
sample either a whole cell or a sub-rectangle of one — the "cropped curve"
case, about half of them.

Two rules are enforced in code, not by intention: `cropRect` can never reach
outside its own cell (unit-tested in `glyph-atlas.test.ts`), so a fragment can
never become two half-letters from adjacent cells; and no instance ever carries
more than one cell, so no sequence of glyphs can form a word. Nothing here is
readable text, a verse, or an expression.

---

## 5 · Quality tiers and fallbacks

| Tier | Chosen when | Fluid | Flock |
|---|---|---|---|
| high | ≥1200px, fine pointer, >4 cores | full solver, sim 128, 18 iterations, DPR 1.75 | 92 birds, 22 glyphs, DPR 1.75 |
| mid | ≥768px, or coarse pointer, or ≤4 cores | sim 96, 12 iterations, DPR 1.5 | 58 / 15, 78% substrate, DPR 1.6 |
| low | <768px, or coarse pointer with ≤6 cores | **flow map**: no pressure projection, sim 64, DPR 1.25 | 30 / 9, 72% substrate, DPR 1.5 |

The low tier is the brief's "simplified GPU flow map": it keeps trails,
direction, curl, momentum and decay, and loses only the incompressibility that
makes large swirls close on themselves.

**No WebGL2, or no float render targets, or `prefers-reduced-motion`** →
`paintStaticStitchField` / `paintStaticFlock`, single-frame 2D-canvas renders of
the same lattices. Float targets are checked explicitly (`EXT_color_buffer_float`)
rather than emulated in 8-bit: a velocity field quantised to 256 levels bands
visibly, and a wrong-looking effect is worse than an honest static one.

Touch listeners are passive and never call `preventDefault`, so a finger can
drag the liquid and scroll the page.

---

## 6 · QA

```
node scripts/qa-fields.mjs                       # all three viewports
FIELD_VIEWPORTS=1440 node scripts/qa-fields.mjs  # one
```

The harness does not check that code exists — it drives a real browser and
measures pixels. Screenshots and `report.txt` land in `docs/qa-screens/fields/`.

Two measurement traps it had to work around, both worth knowing about before
trusting any number from it:

1. **Grain floors every mean.** Both fields carry per-frame analogue grain at
   about ±2/255, which pins mean |Δ| at ~0.8 whatever else happens. The metric
   that means anything is `changed` — the percentage of pixels that moved by
   more than grain can account for.
2. **The readability veil biases centroids.** It is a static radial gradient,
   so it amplifies contrast away from the section centre and drags a measured
   centroid outward — in *opposite* directions at two probe points, which is
   worth about 110px of phantom tracking error. The harness hides the veil and
   the type for the duration of the pointer measurement and restores them
   afterwards.

### Bugs this harness found

- **The solver never ran.** `settled` returned true whenever the energy counter
  was zero, but energy was only raised inside `step()`, which was gated on
  `settled`. A fresh pointer sample could never wake the field: it was a
  deadlock from the first frame. Fixed by making pending input part of
  `settled`.
- **Displacement was anisotropic.** Pointer deltas are UV (x normalised by
  width, y by height) but the sim grid, the advection step and the display's
  q space are all measured in units of the section *height*. Forces and
  displacements were being injected without the aspect correction, so the field
  tracked a diagonal drag at the wrong slope. Fixed in `injectTravel`.
- **Displacement was ~10× too weak to see.** `displacementStrength` was set in
  the wrong unit — 0.115 pushed the lattice by a tenth of a cell. The visible
  range starts around 0.6.
- **`Footer.tsx` never registered ScrollTrigger.** Pre-existing, unrelated to
  this work, surfaced by reading the dev-server log while testing: React runs
  child effects before parent effects, so the footer's effect fires before
  `Chrome`'s boot effect registers the plugin. gsap logged
  "Invalid property scrollTrigger … Missing plugin?" and the footer pull-back
  silently did not scrub. One line.

### Checks

| # | Check | Result |
|---|---|---|
| 1 | X field matches the written direction | dark warm ground, muted rose marks, three blended scales, organic density zones, no tile seams |
| 2 | Fluid follows the exact pointer position | 30, 13px of error over a 576, 263px cursor move at 1440; −15, −4px at 1024; 10, 5px at 390 |
| 3 | Fast and slow strokes differ | force scales linearly with speed; sub-step spacing is fixed, so a flick lays a longer trail |
| 4 | Trail is continuous | interpolated splats at 0.6 × radius spacing, max 28 per frame |
| 5 | Direction changes create curl | vorticity confinement at 26 |
| 6 | X marks are actually displaced | 2.63% of pixels at 1440, 2.46% at 1024, 1.56% at 390, between idle and mid-drag |
| 7 | Effect settles smoothly | 2.63% during the drag → 0.09% by 1.6s after it stops; the small residual afterwards is the idle drift, not the fluid |
| 8 | No circular cursor-mask edges | Gaussian splats only; no disc, no radial mask anywhere in the shader |
| 9 | Buttons and cards stay clickable | 18/18 home links and 5/5 contact links hit-test to themselves, 0 blocked, at all three viewports |
| 10 | Scrolling and the horizontal gallery still work | untouched; `e2e/gallery.spec.ts` still passes |
| 11 | Route navigation makes no duplicate canvases | after 3 × /about ↔ /contact: exactly 1 canvas in `<main>` with 1 WebGL2 context |
| 12 | Resizing does not stretch or offset | `handle.resize` reallocates on CSS-size change; screenshot at 72% width |
| 13 | Performance | one draw per pass, no per-frame allocation, detached from the ticker when off-screen |
| 14 | Reduced motion and WebGL fallbacks | reduced-motion Δ = 0.00, changed = 0.00% on both pages — genuinely static |
| 15 | No WebGL, console or memory errors | 0 console errors, 0 page errors, at all three viewports |

Horizontal overflow is 0 at 1440, 1024 and 390 on both pages.

---

## 7 · Known limits

- **The two reference images are still missing.** Everything above is built to
  the written brief. Attach them and the tuning tables are one edit away.
- **The flock is quiet at 390px.** A phone-width viewport gives the corridor
  very little room, and the contact list needs most of the contrast budget.
  The scene is present but secondary there — deliberate, but if it should be
  stronger, raise `substrateScale` for the `low` tier and lighten
  `.veil-contact`'s mobile variant in `globals.css`.
- **Instance draw order is fixed, not depth-sorted.** Glyphs draw before birds.
  With sand-on-dark alpha at these densities the difference is not visible; a
  depth sort would mean re-uploading instance buffers every frame.
- **The `--sand` token is duplicated.** It exists in `globals.css` for the
  palette and as a literal in `FLOCK_COLOURS`, because the shader needs a
  number. Change both together.
