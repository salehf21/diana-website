# Content Gaps — facts missing from the source material

Recorded per the no-invention rule; the site ships without these, written
neutrally. Items marked ★ would most improve the site if Diana supplies them.

Updated after the second delivery (`~/Downloads/Final/`), which resolved a large
part of the previous list — see docs/CHANGE_REQUEST_02.md §0.

## Resolved by the second delivery

- Contact details: email, **phone (+962 79 599 5711)**, LinkedIn, city — all
  transcribed from her CV.
- The whole commercial career (five posts, 2007–2025), education (MFA 2023,
  BVA 2007), publications, skills.
- Teaching: eight dated programmes and two photographs.
- Client list: 21 real marks, supplied by Diana for exactly this purpose.
- Project taxonomy: her own portfolio deck names and categorises every design
  project.
- Three projects that were previously invisible: **Al Handal**, **Al Mobheron**,
  **Mobile App Interface**.
- A portrait substitute: her own illustrated mark from the deck's closing page.

## Open questions

### Ownership
- ★ **`2/Branding/mafad/mafad .png`** — a brand with one 212×156 px file, no
  deck page, no CV mention, no other asset. Who is the client, and is there a
  usable export? Currently unassigned and unpublished
  (docs/PROJECT_MANIFEST.md).
- **d3 / Prezlab** — the infographic carries the d3 mark but the file is named
  after an agency. Which of the two commissioned it? Copy stays neutral.

### Missing facts per project
- **Years**: Palestine Books, Rowaq, Yamam, Ajbal, Al Handal, Al Mobheron,
  Hadil's Makery, ACKD, Bin Zaid, Icekadenya, KITCO, Mobile App UI, and the NFT
  drop. Year cells render absent rather than guessed.
- **Mobile App Interface** — no client is recorded anywhere. The CV places the
  discipline at Authorides (2016–2018) but does not tie this work to it.
- **Al Handal** — only the presentation page survives; no source artwork.
- **Roles**: Diana's exact scope on the profile and brochure projects (layout vs
  identity vs supplied renders). Copy claims nothing beyond the evidence.
- **It Grows Within** — exhibition name/venue of the final installation; artist
  statement; high-res of the two gallery photographs.
- **Zad** — venue/programme name of the exhibition weeks (file dates suggest
  March 2022); team credits (a second artist appears in the photographs).
- **All That Pulse** — materials and dimensions; a longer motion video (only
  5.4 s exists); the piece's audio, which the site cannot reproduce.
- **MetaFour** — Diana's design scope on each poster; who is who in the group
  portrait; [Digital] Transmissions II dates and venue; Art & Hiwar artefacts;
  any Cultural Games Lab imagery.
- **Teaching photographs** — who is pictured is not stated, so the alt text
  describes the scene rather than naming anyone. ★ Confirm whether Diana is in
  `training_2` so the caption can say so.

### Diana's brief, not yet satisfiable
- ★ **Contact form.** `Final structure.docx` asks for Name / Email / Message.
  Nothing on this site has a backend, and a form that silently drops messages
  is worse than an address. Needs a decision: a form service (Formspree,
  Resend + a route handler), or keep the direct details. Contact currently
  ships the details.
- **"Publications & Media" as a third portfolio category.** Her brief proposes
  it, and the CV evidences two articles in *Etar Fanni* plus the Columbia
  University Global Centers paper — but no artefacts were delivered and the
  "creative writing for television" she mentions has no evidence at all. The
  writing appears on About under **Written**; there is no category for it.
- **Card artwork.** Her brief says "Cards (ill provide design)" for the
  portfolio section. Not received; the two category bands are authored.

### Re-export wishlist (from .ai sources — excluded from this build by instruction)
- ★ MetaFour logo sheet and both posters at 2×+ (596–843 px now, which caps
  their display at 298–562 CSS px).
- Client marks for the loop are 35–176 px wide — fine at 20–38 px optical
  height, but a 2× set would survive a retina screen better.
- KITCO trio, Bin Zaid dielines, Palestine covers (individually, high-res),
  profile hero pages (ACKD / Ajbal / Yamam / Horan at 843 px).

## Authored Arabic strings — APPROVED (Saleh, 2026-07-31)
«فن · تصميم» (hero + loader) · «تعال نحكي» (footer + contact) · «لوحة ٠١…»
plate numbering. Everything else Arabic on the site is quoted from Diana's own
material. *(«حملات وهويات» retired with the campaigns strip it labelled.)*

## Quality caveats encoded in the data layer
- Client-document typos (Yamam "KINGDOM OD", placeholders "0000 m2" / "00
  ELEVATORS", Rowaq lorem letterhead, Experia "Healthecare", ACKD
  "manyaccreditation") → affected pages excluded or shown sub-legible.
- md5 duplicates skipped: It Grows Within ×2, Zad same-frame re-encodes ×2.
- Art.docx contains an AI-chat artifact sentence (Zad section) — publishing it
  is forbidden; the data layer stores only the cleaned paragraph.

---

## Arabic copy — needs Diana's review (added 2026-08-01)

The site is now bilingual (see `docs/BILINGUAL.md`). Two things about the
Arabic that Diana has to see before this is published:

**1. The Arabic is a translation, not her words.** Her CV is in English despite
its Arabic filename, and her portfolio deck carries Arabic only in project
titles. There is no Arabic source for her prose. Everything Arabic on this site
that is longer than a label was therefore written for this build, translating
facts that are already evidenced in English. Translating a verified fact is not
inventing one — but it is her name on it, in her first language, so it needs
her sign-off. The strings live in:

- `src/i18n/terms.ts` — interface copy, discipline labels, role lines
- `src/data/projects.ts` — `titleAr`, `leadAr`, `noteAr` on categories and collections
- the `<T ar="…">` branches inside the page components

**2. Long-form content is still English in Arabic mode.** Specifically: the CV
narrative (`INTRO`, `SUMMARY`, `TEACHING_STATEMENT`, the five job histories and
their bullets, the eight teaching programmes, publications and education) and
the 27 project taglines and case bodies. These render in English with the
Arabic interface around them. Two ways to close it, Diana's call:

- she supplies the Arabic herself — much the best outcome, and the reason this
  was not simply auto-translated wholesale; or
- a first-pass translation is written and she edits it.

**3. Twelve projects already have her own Arabic titles** (`titleAr`), taken
from her deck. Those are hers and are used as the headline in Arabic mode.
The other fifteen fall back to the Latin title.
