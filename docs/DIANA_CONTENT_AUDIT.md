# Diana Habashneh — Content Audit

Audited 2026-07-31. Every exported image (151 png/jpg/jpeg) was visually read by five
analyst agents; 3 mp4 videos probed for metadata; `3/Art/Art.docx` transcribed.
Per user instruction, all 26 `.ai` Illustrator sources, `.dng`/`.CR2` raw files and
temp files are **excluded** — only exported images and videos are used.

## Source inventory

| Group | Folders | Usable assets |
|---|---|---|
| `1/` | Ackd (16 pp), Ajbal (8 pp) | 24 profile-page PNGs, ~843×593 |
| `2/` | Branding (mafad, Rowaq Al Ordon, Hadil's Makery, mobheron), MetaFour, Yamam, Horan Profile, Experia, Packaging, Chilli, cheese, arabic-spice, Palestine books, Social media | 60 PNGs/JPGs |
| `3/` | Art (All that Pulse, It Grows Within, Zad, NFT, Metafour), Design (22 logos), Art.docx | 67 images, 3 videos, 1 docx |

## The written evidence (Art.docx)

Real, first-person descriptions exist for: **All That Pulse** (2023, Digital
Transmissions, Arduino/motion/light/sound installation), **Zad** (2022, food-design
program with Rum Planet Camp, Fabrakat exhibition at the Jordan National Gallery),
**Inaugural NFT Exhibition in Jordan** (2023, curator + exhibiting artist, I-Dare ×
GIZ), **It Grows Within** (2025, with Aya Abu Ghazaleh, Diriyah Art Futures residency,
tatreez-derived stamps + bespoke book font), **Hikayat: Zareef Altoul** (2026,
project manager + lead designer, inclusive theatre), **MetaFour Collective**
(co-founded 2023 in Amman; Digital Transmissions II, TechnoSketch, Art & Hiwar,
Cultural Games Lab), and the positioning line: *"Over 15 years of bridging
multidisciplinary art, design strategy, and operational leadership to manage and
execute impactful cultural initiatives across the region."*

⚠️ The docx contains one stray AI-chat artifact inside the Zad paragraph ("Here is
the perfect blend of both options…") — **must never be published**; the Zad copy is
usable from the sentence "Developed in collaboration with Rum Planet Camp…" onward.

## Professional positioning (evidence-driven)

The strongest, deepest, most personal work is **cultural/installation art with a
craft-and-research spine** (Zad, It Grows Within, All That Pulse — each has a full
research → craft → exhibition arc, press links, named institutions) plus
**culturally rooted bilingual graphic design** (Palestine book covers, Horan tatreez
system, MetaFour posters, 22-mark Arabic/Latin logofolio). Commercial profile work
(Ackd, Yamam, Experia) is competent breadth, not the lead.

**Positioning: multidisciplinary artist & designer — art installations, cultural
initiatives, and bilingual brand design, Amman/the region.** The portfolio leads
with the art-and-culture arc and carries commercial design as a second register.

**The recurring visual thread is tatreez / the pixel-grid motif** — literally the
subject of It Grows Within, the design system of Horan's Eagle and the Palestine
covers, and echoed in the NFT card's pixel strip and the Transmissions II poster's
pixel dissolve. This is the authentic seed for the site's own motion identity
(pixel-dither reveals ≈ Son Daven's dither-cell wipe, but ours is *hers*).

## Curation verdicts (from visual analysis)

- **Hero case studies:** It Grows Within · Zad · All That Pulse · Palestine Books ·
  Horan's Eagle · MetaFour (identity + Transmissions II & TechnoSketch posters + NFT
  exhibition, one "cultural-tech" cluster)
- **Strong:** KITCO Kettle Cooked (merge chilli/cheese/arabic-spice — one campaign,
  three colorways), Rowaq Al Ordon, Yamam (curate pages 01/05/09–12; drop unfinished
  06–08), Bin Zaid coffee + Icekadenya (packaging pair), Ajbal, Logofolio (22 marks)
- **Supporting/archive:** Ackd, Experia, Hadil's Makery, Social-media selection
- **Exclude from gallery:** mafad (212 px only), Metafour team portrait (goes on
  About), NFT stays inside the MetaFour/NFT cluster
- **Text-only (About/CV timeline, no images exist):** Hikayat: Zareef Altoul,
  Art & Hiwar, Cultural Games Lab, curator roles

## Hard constraints discovered

1. Most exports are ≤1200 px wide (profile pages 843 px) — full-screen use must lean
   on the true high-res assets: Zad DSLR photos (5184 px), It Grows Within photos
   (3072–4096 px), All That Pulse (3072×4080), Condor Independence Day (3347 px).
   Low-res pieces are shown at editorial sizes (not full-bleed) — the layout system
   is designed around this split. See CONTENT_GAPS.md for the re-export wishlist.
2. Logofolio exports are 256 px white-on-transparent → dark-background marquee at
   small display size only.
3. Client documents contain typos/placeholders (Yamam "0000 m2", Rowaq lorem
   letterhead, Experia "Healthecare") — never show these at legible size.
4. Exact duplicates exist (md5-verified) and same-frame re-encodes; the data layer
   references one canonical file per frame.
5. Videos: Zad.mp4 98 s + MVI_5348 78 s (compressed to web at
   `public/assets/video/`), All That Pulse 5.4 s vertical clip. All muted-autoplay
   safe; All That Pulse is a *sound* work — its case study must say sound is part of
   the piece rather than fake it.
