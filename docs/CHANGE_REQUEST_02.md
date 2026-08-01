# Change Request 02 — information architecture, typography, content model

Supersedes the parts of the original brief it contradicts. Everything not
mentioned here still stands (docs/REFERENCE_WEIGHT_MATRIX.md, DESIGN_REVISIONS,
the no-invention rule, the .ai exclusion).

## 0. What arrived with this request

A second delivery was found outside the project folder, in
`~/Downloads/Final/`, and is the reason most of this was possible:

| Material | What it settled |
|---|---|
| `ملف الأعمال_ديانا حباشنة.pdf` + `Design Export/1x` (16 pages) | Diana's **own portfolio deck**, which titles and categorises every design project in her words. This is now the taxonomy authority. |
| `السيرة الذاتية_ديانا حباشنة.pdf` | The full CV: five posts, eight teaching programmes, publications, education, skills, phone and LinkedIn. |
| `Final structure.docx` | Diana's own brief for this site — the About headline, the intro paragraph, the three teaching streams, and her request for a clients bar and a contact form. |
| `Loop Client Logo/` (21 marks) | Real client and institution logos for the loop. Nothing invented. |
| `Design Logos/` (22 marks) | The logofolio at true proportions, replacing 256×256 squashed squares. |
| `training_1.JPG`, `training_2.JPG` | The only photographs of Diana's teaching practice. |

These were copied into `4/` (gitignored, originals untouched) and run through
the normal asset pipeline. The CV ships verbatim at `/docs/diana-habashneh-cv.pdf`.

## 1. Information architecture

Four primary destinations. `/work` is gone.

```
/                     cinematic landing
/design               category listing
/design/[slug]        15 case studies
/art                  category listing
/art/[slug]           5 case studies
/about                CV as an editorial story
/contact              details, no fake form
```

Packaging is not a fourth nav item: Diana's own deck files it as a **discipline
inside design**, alongside Branding, Editorial, User Interface, Social Media and
Logos. It is a collection on `/design`, anchored at `/design#packaging`, and its
projects live at `/design/bin-zaid` and `/design/icekadenya`.

Every former `/work/*` URL 308-redirects to its new home (`next.config.ts`),
including the two that no longer exist as single pages.

## 2. Content model — the grouping bug

`/work/packaging` was one page holding two unrelated clients (a coffee roaster
and an ice-pop brand). `/work/selected-posters` was one page holding eight.
Both were the same mistake: **a folder was treated as a project**.

The model is now Category → Collection → Project → Assets
(`src/data/projects.ts`). Projects that split out:

| Was | Now |
|---|---|
| `packaging` | `bin-zaid` · `icekadenya` (+ `kitco-kettle-cooked` moved here from "campaign") |
| `selected-posters` | `condor-independence-day` · `unfpa-mariam` · `tedx-alain` · `stickhouse-cupido` · `nea-labour-day` · `jordan-tourism-madaba` · `d3-infographic` |
| `metafour` (held the NFT show too) | `metafour` · `nft-exhibition` |

Projects that arrived from the deck: `al-handal`, `al-mobheron`, `mobile-app-ui`.

A `kind` field distinguishes a **case** (its own route, its own story) from a
**piece** (one image, one occasion, one client — shown in the category index
with its own caption and no invented case study). Seven single pieces would
have been dishonest as case studies and are not pretending.

`docs/PROJECT_MANIFEST.md` is generated from the data and lists all 209 source
files with their project, confidence grade and usage. One file is genuinely
unassignable and is flagged rather than absorbed.

## 3. Typography — Futura LT

The licensed files supplied in `~/Downloads/font` are self-hosted as woff2 in
`public/fonts` (20 files, 240 KB total). Fraunces, Archivo and Space Mono are
removed entirely. `src/app/fonts.css` declares every weight and style.

The vendor stylesheet collapses the Condensed cuts into the roman family, which
makes them unreachable; two families are declared instead. Three registers, one
family:

| Register | Face | Use |
|---|---|---|
| `.display` | Futura LT Bold 700 / Heavy 900, −0.02em | headlines, project titles |
| body | Futura LT Book 400, +0.006em, 1.62 | reading text |
| `.meta` / `.numeral` | Futura LT Condensed Bold 700 / ExtraBold 800, +0.16em, uppercase | labels, counters, years |

`FuturaLT-Book` and `FuturaLT-Bold` are preloaded; the rest load on demand.

**One necessary exception:** Futura has no Arabic coverage. Noto Kufi Arabic
carries Arabic runs only. Every Latin glyph on the site is Futura.

## 4. The horizontal gallery

One component, `HorizontalProjectGallery`, used by both category pages.

- Desktop: ScrollTrigger `pin`, `scrub`, `ease: none`. Travel distance is
  `track.scrollWidth − section.clientWidth`, measured after images decode and
  fonts settle, recomputed on every refresh (`invalidateOnRefresh`), and used
  for *both* the translation and the trigger `end` — so the last plate lands
  flush against the right margin exactly as the pin releases.
- **No pointer handlers exist on it.** Plates are ordinary `TransitionLink`s,
  so click, Cmd/Ctrl-click, middle-click, focus and Enter all work natively.
  The counter and progress rule sit in a `pointer-events: none` layer.
- Plates are sized by height, taking their width from each artwork's own
  proportions and capped at its sharpness limit — nothing is cropped to a card.
- Below `lg`: native horizontal scrolling with snap points. No pin, no trap.
- Reduced motion: a plain two-column stack.

## 5. Client loop

Two rows, opposite directions, 21 real marks. The group carries the inter-group
gap as trailing padding so `group.offsetWidth` *is* the loop period; clones fill
the viewport plus one period; the tween wraps `x` into `[−period, 0)`. There is
no frame at which the row is short of the right edge, which is what makes a seam
impossible rather than unlikely. Rebuilt on width resize.

## 6. About and teaching

`src/data/cv.ts` transcribes the CV. The About page runs statement → **teaching
chapter** → studio track (five posts, backwards) → convened / written / studied
/ works in. Teaching is the second thing on the page and the longest section,
with the eight dated programmes, the three streams in Diana's own words, and both
training photographs. The teaching section also appears on the landing page,
which is where Diana asked for it.

## 7. Contact

Real details only: email, phone, LinkedIn, city, languages, CV download, and
Diana's own illustrated mark (cropped from her deck's closing page). No contact
form — nothing here has a backend to receive one, and a form that silently drops
messages is worse than an address. Logged in CONTENT_GAPS.
