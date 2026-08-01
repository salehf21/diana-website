# MetaFour — Flagship Case Study Plan

`/art/metafour` · `tier: "flagship"` · first chapter on the landing page ·
first plate in the Art gallery.

## 1. What was actually found

A case-insensitive sweep for `metafour` / `meta four` / `meta-four` across the
whole delivery returned:

| File | What it is | Px |
|---|---|---|
| `2/MetaFour/final_logo.png` | The identity sheet — Arabic calligraphy «ميتافور» over spaced Latin capitals, in dark and light lockups | 596×596 |
| `2/MetaFour/Technoskecth Poster.png` | TechnoSketch exhibition poster — glitched classical busts on a vaporwave gradient | 843×1191 |
| `2/MetaFour/poster.png` | [Digital] Transmissions II poster — an archival market photograph dissolving into mint-green pixels | 843×1191 |
| `2/Social media/Open call DT.png` | Open call for JARS 2023–2024, organised by MetaFour with FutureEverything, funded by the British Council | 1081×1081 |
| `3/Art/Metafour/IMG_5267.jpg` | Black-and-white portrait of the four members | 1080×1350 |
| `4/Clients/Asset 21.png` | The MetaFour mark, again, in the client strip | 86×35 |
| `4/Logofolio/Asset 51.png` | The MetaFour mark in the logofolio | 141×59 |
| `3/Art/It Grows Within/metafourcollective_*.jpeg` | Two gallery photographs posted by the collective — they document *It Grows Within*, not MetaFour, and stay on that case | 2 files |

Written sources: Art.docx (founding, founders, exhibitions), Diana's CV
(Digital Transmissions II, TechnoSketch, Art & Hiwar, Cultural Games Lab).

## 2. What can be verified

- Co-founded **2023, Amman**, by Aya Abu Ghazaleh, Diana Habashneh, SalahEddin
  AlQawasmi and Zaid Abueisa. *(Art.docx)*
- Positioning: a cross-disciplinary platform bridging art, design and emerging
  technologies, connecting artists, technologists and researchers across the
  Middle East and beyond. *(Art.docx, verbatim)*
- **[Digital] Transmissions II, 2023–2024** — international artist residency
  programme on digital culture, co-managed by Diana with the Jordan National
  Gallery of Fine Arts, the British Council in Jordan and FutureEverything (UK).
  *(CV, and the funders' logos are on the open-call artwork)*
- **TechnoSketch — "A Tale From The Future", 2024** — exhibition connecting
  artists and cultural organisations from Jordan, Yemen and the UK, at Wadi
  Finan Art Gallery. *(CV + Art.docx + the poster itself)*
- **Art & Hiwar** — three-day international virtual forum on ethics, creativity
  and identity in the age of AI. *(Art.docx)*
- **Cultural Games Lab, Yemen** — with the Hadhramout Culture Foundation,
  UNESCO and the European Union. *(CV; all three logos are in the client strip)*
- The identity: Arabic calligraphy whose final letter terminates in a solid
  red-orange point, locked to spaced geometric Latin capitals. *(the logo sheet)*

## 3. What is missing

Recorded in CONTENT_GAPS, not filled in:

- Diana's specific design scope on each poster (art direction vs execution).
- Which member is which in the group portrait.
- Exhibition dates and venue for [Digital] Transmissions II beyond the year.
- Art & Hiwar dates, participants, and any artefacts.
- Any Cultural Games Lab imagery.
- Higher-resolution exports: the logo sheet and both posters are 596–843 px,
  which caps their display at 298–562 CSS px under the sharpness rule.

## 4. Structure — four movements

The page is built from the two facts that define the project: the name is
*meta* + *four*, and there are four founders. It runs as four numbered
movements, and each movement takes on the register of what it documents.

| № | Movement | Register | Content |
|---|---|---|---|
| 01 | **The mark** | Quiet, dark, centred. The identity paragraph beside the logo sheet, then METAFOUR set as Latin capitals at the mark's own 0.28em tracking. | The one fixed element in the system. |
| 02 | **[Digital] Transmissions II** | Mint pixel. The residency poster large, the open call inset and offset below it. | The programme, its partners, its year. |
| 03 | **TechnoSketch** | Vaporwave. The poster full height, uncropped, `object-contain` — it is a poster and gets to be one. | The Jordan–Yemen–UK exhibition. |
| 04 | **The four** | Plain. Four names as a numbered list against the group portrait, then the collaborations paragraph. | The people. |

Movement headers are a rule, an oversized condensed numeral at 25% opacity, and
a letterspaced uppercase title — the same device the posters use for their own
section marks.

## 5. Why this fits, and why it is not reusable

MetaFour's own work has no house style: TechnoSketch is vaporwave glitch,
[Digital] Transmissions II is a mint pixel dissolve, and the mark is severe
black calligraphy. A single template would have to flatten all three into one
look and would misrepresent the collective. Letting each movement carry its own
register *is* the identity — the mark holding a deliberately inconsistent body
of work together from the corner.

The four-movement structure only makes sense for a collective of four with four
strands of activity. Nothing else in the portfolio can inherit it, which is the
point: `CaseRhythm` dispatches on slug, and `metafour` has its own branch
alongside `it-grows-within`, `zad`, `all-that-pulse` and `logofolio`. Every
other project falls through to the deliberately plain `CompactCase`.

## 6. Placement

- Landing page: **chapter 01 of 06**, `wide` variant, dark scene.
- `/art`: **plate 01**, `flagship` tier — the tallest plate in the track (66svh
  against 58/48/40 for the other tiers).
- About: linked from two entries under **Convened**.
- Cross-referenced from `nft-exhibition`, which Diana curated in the same year.
