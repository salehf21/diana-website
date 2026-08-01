# Recomposition audit — round 4

The comparison that preceded the work, and the record of what was changed.

Method: `https://sondaven.com/en` and this site were loaded side by side at
1440×900, 1280×800 and 390×844 and walked from the first frame to the footer
(nine scroll stops each), with the reference's computed styles measured rather
than described — type scale, tracking, painted grounds, section paddings, media
sizes. Raw numbers in `docs/EDITORIAL_SYSTEM.md` §1.

## A · Section by section

| Reference behaviour | This site, before | What did not match | Change made | File |
|---|---|---|---|---|
| Hero: full-bleed image, tiny kicker, wordmark enormous and off-centre, metadata on a hairline at the very bottom edge | Liquid field at even opacity across the whole frame; three rows evenly distributed down the middle | The field read as wallpaper and hid the photograph; the composition was symmetrical | Field masked into the upper end corner so it is a *region*; name set low against the start margin at `--display-xl`; lede hung off its last baseline at the far end; hairline + ledger closing the bottom edge | `src/app/page.tsx` |
| Two grounds only, no gradients; panels **hang across** section joins | Every section a closed rectangle, hard edge to hard edge | Nothing crossed a boundary anywhere on the site | `.lift` introduced and used at eight places — statement panel over the doors, MetaFour plates, contact mark, pieces field, case turn | `globals.css` + all pages |
| Eleven type rungs, 10→144px, span 14× | Four rungs in practice; two display sizes carrying every heading | No middle of the ladder | `--display-s`, `--display-xs`, `--text-l` added; `.meta` cut 0.74→0.68rem and 0.16→0.115em; display tracking −0.02→−0.032em | `globals.css` |
| Padding varies by role — a movement break is 3× a continuation | `py-20`/`24`/`28`/`32`, effectively uniform | The page had no pulse | `--band-xl…xs`, chosen per section role; top and bottom bands deliberately unequal | everywhere |
| Alternating bands never appear; scale carries hierarchy | Two doors mirrored image-left/image-right at equal scale | The template's signature move | Design 62 % wide bleeding off the start edge at 16:9; Art 43 % held inside at 3:4; different type rungs | `src/app/page.tsx` |
| No centred columns | `mx-auto max-w-4xl text-center` statement; centred footer stack; centred contact mark | Three centred blocks | Statement set in an ink panel lifted across the join; footer asymmetric; mark bled off the end margin | `page.tsx`, `Footer.tsx`, `contact/page.tsx` |
| No card grids | Three-card teaching grid ×2, three-column pieces grid | The shape a template reaches for on any list of three | Teaching → numbered ledger; pieces → twelve-column field of six composed slots with per-slot spans, offsets and bleeds | `page.tsx`, `about/page.tsx`, `CategoryIndex.tsx` |
| One hairline weight draws the whole grid | Only the dashed stitch divider | No structure between blocks | `--rule`, `.rule-t/-b`, `.ledger`, `.ledger-row` | `globals.css` |
| Media at three scales: artefact, editorial frame, full bleed | Equal-sized images in rows; `i % 2 ? "md:mt-20"` stagger | Equal image sizes, mechanical offset | `CompactCase` rebuilt to derive rhythm from each asset's real aspect ratio | `CaseRhythms.tsx` |
| Case openings differ | Every case title at `--display-l` | Twenty cases, one opening | `titleRung()` fits the rung to the title's length | `CaseChrome.tsx` |

## B · Why each section read as generated, and what replaced it

| Section | Why it read as AI-generated | Principle applied | Static change | Animation |
|---|---|---|---|---|
| Home hero | Even wallpaper field; three rows justified down the middle | Weight one corner, leave the diagonal open | Masked field, name low-start, lede hung at the end, closing ledger | untouched — same shader, solver and tuning; mask is on a wrapper |
| Home doors | Alternating image-left/right, equal scale, equal padding, a pill under each | Scale carries hierarchy | 62 % bleeding plate vs 43 % held plate, different aspects and rungs | untouched — same hover transitions, same counts |
| Home statement | `text-center mx-auto max-w-4xl` in its own rectangle | Cross the join | Ink panel `.lift`ed up over the doors section | untouched — `data-highlight` kept on the same `<p>` |
| Home teaching | Three-card grid + image-left/text-right | Lists are ledgers | Numbered ledger, hanging indents, portrait bleeding off the start edge | untouched |
| Chapters | Four variants, all `py-20` grids with one title size | Air is the variable | Per-variant band and rung; `wide` runs full-bleed, `tall` keeps most of the frame empty | untouched — `data-parallax` on the same div |
| Category index | Header stack at one indent; three-column pieces grid | Composed field, not a grid | Twelve-column field, six slots, mobile indents so it does not collapse into a feed | untouched — horizontal gallery not opened |
| About | Résumé template: h1, two equal columns, card grid, three identical lists | Movements, not sections | Six movements on four grounds; timeline as a ledger with a quiet numeral column; MetaFour given a scene with overlapping plates at contrasting scales | untouched |
| Contact | Two equal columns, centred mark, address as a table row | The thing they came for is the largest thing | Email and phone at display scale on asymmetric rules; mark bled and lifted | untouched — flock and veil in place |
| Footer | `items-center text-center`, three stacked items | Colophon, not a centred stack | Invitation at the start margin, address answering from the end, imprint on a twelve-column line | untouched — the scale tween still owns `innerRef` |
| Case studies | `CompactCase`: centred cover, paragraph column, equal two-up with a modulo stagger | Rhythm comes from the material | Sequence derived from each asset's aspect ratio; ledger metadata; the turn hangs across its own rule | untouched — `CaseVideo`, `DragStrip` byte-identical |

## C · Paper stock

New. Two generated tiles at different periods, one global fixed sheet, per-scene
character, three modifiers and a print treatment for selected material plates.
Specification and strengths in `docs/EDITORIAL_SYSTEM.md` §5.

## D · Freeze

`node scripts/qa-freeze.mjs <baseline>` — byte-identity for every frozen file,
plus an animation-hook and CSS-transition census for the files that were
recomposed. Result: **FREEZE HELD**.

One accounting note. `src/app/contact/page.tsx` went from 8 `data-reveal` source
sites to 9, because the single five-row contact `<dl>` was split into a two-row
call ledger and a three-row register. The number of reveals *rendered* is
unchanged at 14 — the split moved rows between two maps, it did not add an
animation.
