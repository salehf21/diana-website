# AI-Aesthetic Audit

Page-by-page pass over the previous build against one question: **could this
section appear unchanged on someone else's portfolio?** Where the answer was
yes, it was removed or rebuilt from Diana's own material. Nothing was defended
on the grounds that it already worked.

Severity: **B**locker · **H**igh · **M**edium · **L**ow.

---

## Landing page

| # | Element | Why it read as generated | Sev | Action | Evidence used for the replacement | Final fix |
|---|---|---|---|---|---|---|
| 1 | Hero tagline "Art installations, cultural initiatives, and bilingual brand design — Amman." | A comma-list of service categories. Any multidisciplinary designer could run it verbatim. | M | Replace | Diana's own headline in `Final structure.docx` | "Bridging the digital, the tangible, and the educational." |
| 2 | "Campaigns & identities" drag strip | Five projects at an identical `aspect-[4/3]` crop in a scrolling row — a card carousel with a drag affordance bolted on. It also duplicated the horizontal-gallery idea the category pages own, which turns a device into a mannerism. | H | Remove | — | Cut entirely. The landing page now has one horizontal device (none), the category pages have theirs. |
| 3 | "Twenty-two marks" logofolio marquee | A logo marquee is the single most template-like section on the web, and these were 256×256 squares with the marks squashed to fit. | H | Redesign | 21 real client/partner marks from `Loop Client Logo`, at true proportions | Replaced by the two-row client loop: real clients, optical height normalisation, hairline rules, archive caption. The logofolio lives on `/design/logofolio` at true proportions. |
| 4 | No section for teaching | Not an AI tell, but a content failure: Diana asked for one and it was absent. | H | Add | `Final structure.docx` + CV | Teaching section with the real workshop photograph and the three streams in her words. |
| 5 | Section order: hero → statement → 6 chapters → strip → marquee → teaser | Every section full-width, similar height, evenly spaced. Rhythm was uniform. | M | Recompose | — | Two asymmetric category bands added at position 2, different heights and opposite alignments; chapters re-ordered so dark/light alternates strictly; teaching section is a 2-column break; loop is a thin band. |

## Work index (`/work`)

| # | Element | Why | Sev | Action | Final fix |
|---|---|---|---|---|---|
| 6 | The whole page | A numbered list with a hover thumbnail preview. Correct, useful, and identical to a hundred other portfolio indexes. It also mixed art and commercial work in one column, which is the thing the new IA exists to stop. | M | Redesign | Deleted. `/design` and `/art` each run three passes over their own set — pinned gallery (look at this), collection ledger (what is here), single pieces (the tail) — so the same content is never presented the same way twice. |

## Project pages

| # | Element | Why | Sev | Action | Evidence | Final fix |
|---|---|---|---|---|---|---|
| 7 | `packaging` — one project titled "Bin Zaid & Icekadenya", tagline "Gold-on-black Arabic coffee arches; a watermelon kid on mint pinstripes." | Two unrelated clients joined with a semicolon. This is exactly what an automated grouping produces: a description that lists rather than explains, because there is no single thing to explain. | **B** | Split | Diana's deck names "Ben Zaid — Packaging"; the Icekadenya brand is legible on its own panel | Two projects, two routes, two stories, zero shared assets. |
| 8 | `selected-posters` — "One-off pieces across UNFPA, Condor Jordan, the Jordan Ministry of Tourism, NEA, TEDxYouth@AlAin and Stickhouse, alongside a d3 infographic." | Same failure at larger scale: eight clients in one sentence. | **B** | Split | Each client's mark is legible inside its own artwork | Seven separate pieces, each with its own client, type and caption, in a `kind: "piece"` index that does not pretend to be a case study. |
| 9 | Every non-authored case used `CompactCase`: cover → paragraphs → two-column alternating grid | One template with a `md:mt-20` offset on odd items. The offset is the only art direction, and it is applied by index parity rather than by content. | H | Accept, deliberately | `CompactCase` is now explicitly the plain register, used only where the material is a handful of flat page exports. Projects with enough material get their own function (`metafour`, `it-grows-within`, `zad`, `all-that-pulse`, `logofolio`). Making all fifteen "unique" would have been decoration, not art direction. |
| 10 | Logofolio grid: 22 marks force-fitted into `h-20 w-20` squares | The marks are between 70×121 and 372×127. Squaring them distorted the proportions of work whose entire point is proportion. | H | Rebuild | `Design Logos` exports at true size | Fixed optical band, `object-contain`, each mark keeps its own shape. |

## About

| # | Element | Why | Sev | Action | Evidence | Final fix |
|---|---|---|---|---|---|---|
| 11 | "Disciplines" — a numbered list of eight capability nouns (Art installations · Cultural project management · Curation · Brand identity · …) | A capabilities list. It was also **not sourced from anything** — it was inferred from the projects, which is precisely the invention the brief forbids. | **B** | Remove | Diana's CV | Deleted. The page now carries her five real posts with their real bullets, eight dated teaching programmes, two publications, two degrees, four skill groups. |
| 12 | MetaFour paragraph + portrait on About | Duplicated the case study, so the strongest project appeared twice in weaker form. | M | Remove | — | MetaFour is a case; About links to it from **Convened**. |
| 13 | "Selected years" timeline of six entries | Reasonable, but assembled from Art.docx rather than the CV, so it mixed exhibition dates with collective activity and omitted the entire commercial career. | M | Rebuild | CV | Replaced by the studio track (five posts, reverse chronological) plus **Convened**, which holds the four collaborations the CV names. |
| 14 | Section rhythm: three sections, all `py-28`, all full-width | Even spacing throughout is one of the clearest generated-layout signals. | M | Recompose | — | Statement (light, tall) → teaching (dark, longest, two-column + three-column + full-bleed photo) → track (light, ledger) → four short columns. One tonal switch, deliberately placed. |

## Global

| # | Element | Why | Sev | Action | Final fix |
|---|---|---|---|---|---|
| 15 | Fraunces + Archivo + Space Mono | A three-family "editorial" stack that is the current default for design portfolios. | H | Replace | Futura LT only, self-hosted, three registers from one family. Also a hard client requirement. |
| 16 | `data-reveal="fade"` on most elements | The same fade-up everywhere is the most common generated-motion signature. | M | Reassign | `chars` for titles, `lines` for prose, `media` for images, `fade` for small UI only. Each verb has one job; see MOTION_SYSTEM_SONDAVEN §6. |
| 17 | Uniform `aspect-[4/3]` on covers | A card grid wearing an editorial costume. | H | Rebuild | Gallery plates are sized by height and take their width from the artwork's own proportions, capped at each asset's sharpness limit. Nothing is cropped to fit a slot. |
| 18 | Two adjacent chapters sharing a layout variant | Broke the "no two alike" rule the variants existed to enforce. | L | Remap | wide · mirror · plate · mirror · tall · plate, with strict dark/light alternation. |

## Checked and kept

Not everything flagged survived scrutiny. These were examined and deliberately retained:

- **The stitch renderer.** It is not a generic WebGL flourish: the reveal order
  is sampled from Diana's own tatreez horse motif bitmap, and the move from
  pixel-built to photographic is literally what *It Grows Within* and the
  Palestine covers do. It appears in exactly three places (loader, route wipe,
  hero) and nowhere else.
- **The bracket link `[ label ]`.** Reads as an archival caption device and is
  consistent with the plate/ledger language.
- **The rust/bone/ink palette.** Sampled from the rust-printed cotton, the
  aubergine fabric of *All That Pulse*, and the desert kilims in the Zad
  photography. No purple, no cyan, no gradient blobs.
- **`CompactCase`'s plainness.** Deliberate: fifteen bespoke layouts for
  material that is often four flat page exports would be decoration.

## Second pass — "could this appear on another portfolio?"

| Section | Verdict |
|---|---|
| Hero | No — the field is her own motif and the line is her own sentence. |
| Two category bands | Borderline. Two image+title bands are a common shape. Kept because they carry the site's central structural claim (design and art are separate practices) and because the asymmetry, weights and counts are content-driven. Watched. |
| Statement over rust fabric | No — the backdrop is her own printed cotton and the sentence names her actual materials. |
| Chapters | No — six different layouts, bilingual plate numbering, real project titles. |
| Teaching | No — the photographs are hers and the programme list is dated fact. |
| Client loop | Borderline by type, no in execution — real institutions from her own supplied file, two contra-rotating rows, no fade masks hiding a seam. |
| Pinned gallery | No — plate proportions come from the artwork, and the counter/rule is the only chrome. |
| Collection ledger | No — the collections are Diana's own category labels. |
| Single pieces | No — a section that exists specifically to *avoid* fabricating case studies is not a generic pattern. |
| About | No — it is a transcription, not a template. |
| Contact | No — five real lines and her own illustrated mark, no form. |

## Standing risk

The two category bands on the landing page are the one place where the
composition is doing less work than the content. If a further pass is wanted,
that is where to spend it — the rest is now anchored to specific material.

---

## Addendum — the two GPU fields (2026-08-01)

Both were requested explicitly and in detail. They are also exactly the kind of
thing this document exists to police: "random liquid/particle/parallax/WebGL not
connected to the project" is on the banned list. Each was therefore built to a
concept it can be justified by, and constrained the same way as everything else.

| Element | Why it could read as AI-generated | Severity | Decision | Evidence for the replacement |
|---|---|---|---|---|
| Liquid cursor effect | A fluid sim behind a headline is a portfolio cliché and usually means nothing | Blocker if generic | **Redesign around Diana's own mark** — the shapes under the liquid are the cross-stitch X already used by the loader, the route wipe and the hero raster | `motion/stitch.ts` predates this work; the statement it sits behind names thread and iron |
| Statement backdrop | Was a 30%-opacity photograph of rust-printed cotton — a decorative image doing nothing | Medium | **Replaced** by the field, which is generative and reacts | The photo is still used, at full strength, inside the It Grows Within case where it is the subject |
| Scanline background | "Animated background" is the most generic possible brief | High | **Anchored** to one page whose subject is departure and arrival, with forms drawn from Diana's own bilingual practice | Contact carries the city, the clock and the Arabic line «تعال نحكي» |
| Arabic letterforms | Floating Arabic glyphs are a common decorative shortcut and risk becoming nonsense text | Blocker if uncontrolled | **Constrained in code**: isolated letters only, one cell per instance, crops that cannot leave their cell | `glyph-atlas.test.ts` proves the crop bound; no instance can carry two cells, so no word can form |
| Landscape / focal form | The second brief asked for landscape-like forms and a central focal shape | — | **Not built.** The third brief forbade landscapes; the flock is the focal form | Component named `ScanlineFlockBackground` for this reason |
| Rainbow / neon / blobs / particles | The default look of every generated WebGL effect | Blocker | **Never introduced.** Two colours per field, both from the palette; no particles, no blobs, no chrome, no cursor trail | `STITCH_FIELD_COLOURS`, `FLOCK_COLOURS` |
| Repetition | An effect used everywhere becomes wallpaper | High | **One placement each.** Both components take full props and are reusable; neither is reused | `StitchFluidField` appears once, `ScanlineFlockBackground` once |

### Does the composition survive with the animation off?

This is the test the brief set, and it is the one both fields were tuned
against. Turn the motion off — which the reduced-motion path literally does —
and each section still holds:

- The statement is a still cross-stitch field with real density zones and empty
  ground behind a centred sentence. That is a composition.
- Contact is a scanline ground with a frozen flock in the right-hand negative
  space, the type on the left. That is a composition.

The screenshots in `docs/qa-screens/fields/reduced-*.png` are those two states,
and the harness measures them at Δ = 0.00: genuinely still, not slowed down.

### Still standing

The landing page's two category bands remain the weakest composition on the
site. Nothing in this round changed that, and adding a field to them would be
the exact failure this document warns about — compensating for a weak layout
with an effect.
