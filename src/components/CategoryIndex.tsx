import type { CSSProperties } from "react";

import { Footer } from "@/components/Footer";
import { HorizontalProjectGallery } from "@/components/HorizontalProjectGallery";
import { PageFlock } from "@/components/PageFlock";
import { T, U } from "@/i18n/T";
import { disciplineAr } from "@/i18n/terms";
import { Img } from "@/components/Media";
import { TransitionLink } from "@/components/TransitionLink";
import { withArabic } from "@/components/case/CaseChrome";
import { asset } from "@/data/assets";
import { maxDisplayCss } from "@/lib/display-caps";
import {
  CATEGORIES,
  COLLECTIONS,
  collectionsIn,
  hrefOf,
  projectsIn,
  projectsInCollection,
  type CategorySlug,
  type Project,
  type Tier,
} from "@/data/projects";

/**
 * Category listing. Three passes over the same set, each answering a different
 * question — what should I look at, what is here, and what does the tail look
 * like.
 *
 *   1. the horizontal gallery: the strongest cases, at scale, in sequence
 *   2. the field: every case as a picture large enough to judge, in the
 *      collection it belongs to
 *   3. single pieces: one-off work that has no case study and should not
 *      pretend to have one
 *
 * Pass 2 used to be a ledger — a small collection heading with its note pushed
 * to the far end of the page, then hairline-separated rows of title / client /
 * year. That is a dashboard, and it is the thing the client named. A listing
 * for a visual practice cannot be a spreadsheet of the work's *metadata*; the
 * work is the picture. So every case is now a picture at the largest size its
 * own file can honestly carry, with its name beside it at reading scale and a
 * three-word label at the picture's foot. Nothing is ruled, nothing is columnar
 * and no two scenes share a shape.
 *
 * The obvious alternative — an even grid of covers, three across — is the other
 * half of the same rejection: it says every project is the same size and the
 * same importance, and it makes a 792px portfolio export and a 5184px
 * photograph occupy identical cells. The slot list below exists so that scale
 * varies for a reason.
 */
export function CategoryIndex({ category }: { category: CategorySlug }) {
  const meta = CATEGORIES[category];
  const all = projectsIn(category);
  const cases = all.filter((p) => p.kind === "case");
  const pieces = all.filter((p) => p.kind === "piece");
  const featured = cases.filter((p) => p.tier === "flagship" || p.tier === "hero" || p.tier === "strong");
  /* The single pieces all belong to one collection that has no case studies in
     it, so that collection is dropped from the field above and its note — the
     one line of orientation Diana wrote for exactly this group — would never be
     printed anywhere on the site. It belongs here, where the group is. Written
     out in the component it was a second, paraphrased version of a sentence
     that already exists in the data. */
  const piecesNote = COLLECTIONS.find((c) => c.slug === pieces[0]?.collection);

  /* Collections that have nothing to list are dropped before the composition
     runs, so the slot rhythm counts what a reader can actually see. `campaigns`
     is the live case: it holds single pieces only.

     `from` is the running position of a collection's first case in the page's
     single, continuous sequence of scenes. Restarting the rhythm at each
     collection would open every collection with the same shape — the template
     tell — so the sequence runs straight through the page and each collection
     picks it up wherever the one above left off. */
  const listed = collectionsIn(category)
    .map((c) => ({ collection: c, rows: projectsInCollection(c.slug).filter((p) => p.kind === "case") }))
    .filter((g) => g.rows.length > 0);
  const groups = listed.map((g, i) => ({
    ...g,
    from: listed.slice(0, i).reduce((n, prev) => n + prev.rows.length, 0),
  }));

  return (
    <main id="main">
      {/*
       * The opening scene.
       *
       * It was an eyebrow, a title and a paragraph stacked at even intervals
       * across a band, opening on a hairline with a zero-padded count under it
       * — a header device, and the one the client called out. What is left is a
       * single statement at the page's largest rung, its register attached
       * directly above it and its one line of orientation held in a narrow
       * column indented off it. The intervals are deliberately unequal: the
       * register is a breath from the statement, the note a movement.
       *
       * The height is set per category because the flock is frozen and each
       * variant occupies a different part of this section — design's runs down
       * the right on `lg` and up, art's fills the lower half from `md` up. The
       * ground under the statement is not spare space; it is the flock's box,
       * and the section is only tall enough to hold it at the widths where the
       * flock actually renders. Below that the section sizes to its own type.
       */}
      <section
        data-bg="light"
        className={`relative overflow-hidden px-[var(--page-pad)] pb-[var(--band-l)] pt-[max(9rem,var(--band-xl))] ${
          category === "art" ? "md:min-h-[88svh]" : "lg:min-h-[84svh]"
        }`}
      >
        <PageFlock variant={category} />
        <div className="relative z-10">
          {/* The register. Plain digits, not the catalogue numeral: a count of
              what is here is information, and the moment it is zero-padded and
              set in the plate face it becomes an index number introducing a
              section, which is the device that was rejected. */}
          <p className="meta opacity-60" data-reveal="fade">
            <T en={meta.title} ar={meta.titleAr} /> · {cases.length} <U k="cases" />
            {pieces.length > 0 ? (
              <>
                {" "}
                · {pieces.length} <U k="pieces" />
              </>
            ) : null}
          </p>
          {/* Measured in characters rather than rems so the line breaks fall in
              the same place as the type scales, and left ragged: an even rag is
              the tell that a machine set it. */}
          <h1
            className="display display-heavy mt-[var(--band-xs)] max-w-[14ch]"
            style={{ fontSize: "var(--display-l)" }}
          >
            <span data-reveal="chars">
              <T en={meta.lead} ar={meta.leadAr} />
            </span>
          </h1>
          {/* Indented off the statement and set at the lede rung. The indent
              stops well short of the flock's box on both variants, which is the
              constraint that fixes the width here. */}
          <p
            className="measure-tight mt-[var(--band-m)] opacity-75 md:ms-[12%]"
            style={{ fontSize: "var(--text-l)" }}
            data-reveal="lines"
          >
            <T en={meta.note} ar={meta.noteAr} />
          </p>
        </div>
      </section>

      <HorizontalProjectGallery
        projects={featured}
        label={`${meta.title} — selected work`}
        scene="dark"
      />

      {/*
       * The field: every case, as a picture.
       *
       * The stock stays hushed under it for a new reason — this passage is now
       * mostly photographic, and a fibre texture printed at full strength under
       * a photograph fights the photograph's own grain.
       *
       * The bottom band is sized by what comes next, and is never the top
       * band's equal (EDITORIAL_SYSTEM §3): on /design a full movement break,
       * because that void is the ground the pieces section hangs its opening
       * plate into. On /art nothing follows but the footer, which opens on a
       * movement break of its own, so the field closes on a continuation band
       * and the page leaves quickly.
       */}
      <section
        data-bg="light"
        className={`paper-hushed px-[var(--page-pad)] pt-[var(--band-l)] ${
          pieces.length > 0 ? "pb-[var(--band-xl)]" : "pb-[var(--band-m)]"
        }`}
        aria-label={`All ${meta.title.toLowerCase()}`}
      >
        <div className="relative z-10">
          {groups.map(({ collection: c, rows, from }, i) => (
            <div
              key={c.slug}
              id={c.slug}
              className={`scroll-mt-28 ${
                i === 0 ? "" : rows.length >= 4 ? "mt-[var(--band-xl)]" : "mt-[var(--band-l)]"
              }`}
            >
              {/* The collection opens at the chapter rung — `--display-m`, one
                  rung under the page statement and the same rung the pieces
                  section opens on, so every section heading on the page is set
                  at one size and only the page's own statement is set at
                  `--display-l`. Setting the chapters at the statement's rung
                  put five 97px mastheads down /design and left the reader no
                  way to tell the page's title from a section's.

                  The note is set on the same baseline, immediately after the
                  last word of the name. It used to sit in a column at the
                  opposite margin, four rungs up and eight columns away from the
                  thing it described, which is why it read as a table caption. A
                  label belongs against its subject or it belongs nowhere.

                  Wrapping is allowed and expected: "Programmes & Exhibitions"
                  takes the line on its own and the note drops underneath it,
                  still attached. */}
              <div className="flex flex-wrap items-baseline gap-x-[clamp(1rem,3vw,3rem)] gap-y-3">
                <h2 className="display" style={{ fontSize: "var(--display-m)" }} data-reveal="fade">
                  <T en={c.title} ar={c.titleAr} />
                </h2>
                <p className="measure-tight opacity-60" data-reveal="fade">
                  <T en={c.note} ar={c.noteAr} />
                </p>
              </div>

              {rows.map((p, j) => {
                const slot = CASE_SLOTS[(from + j) % CASE_SLOTS.length];
                return (
                  <CaseScene
                    key={p.slug}
                    project={p}
                    slot={slot}
                    /* Only the gaps *between* scenes vary. The first scene under
                       a collection takes a fixed opening interval, so a heading
                       is never separated from the work it names by an accident
                       of where the rhythm happened to land. */
                    className={j === 0 ? "mt-[var(--band-m)]" : slot.gap}
                  />
                );
              })}
            </div>
          ))}
        </div>
      </section>

      {pieces.length > 0 ? (
        /*
         * Single pieces. This was a three-column card grid with seven equal
         * images and seven identical captions, which said these works are
         * interchangeable — and they are not. See PIECE_SLOTS below for how
         * they are placed now; the short version is that the first piece opens
         * the section at plate scale, bled off the end of the page and hung up
         * across the join into the quiet ground above it, and the rest are
         * scattered across a twelve-column field at the largest size each
         * file can honestly carry.
         */
        <section
          data-bg="dark"
          className="px-[var(--page-pad)] pb-[var(--band-xl)] pt-[var(--band-s)]"
          aria-label="Single pieces"
        >
          <div className="relative z-10">
            <div className="md:flex md:items-end md:gap-[clamp(1.5rem,4vw,4rem)]">
              {/* The section's own label is not a centred title over the work.
                  It sits small in the start margin, aligned to the foot of the
                  opening plate, where a printed contents line would sit. The
                  hairline it used to hang from is gone: the page already ruled
                  itself into strips once and that is what was rejected. */}
              <div className="md:w-[32%] md:shrink-0 md:pb-[clamp(0.5rem,3vh,2.5rem)]">
                <h2 className="display" style={{ fontSize: "var(--display-m)" }} data-reveal="fade">
                  <U k="singlePieces" />
                </h2>
                {piecesNote ? (
                  <p className="meta measure-tight mt-4 opacity-60" data-reveal="fade">
                    <T en={piecesNote.note} ar={piecesNote.noteAr} />
                  </p>
                ) : null}
              </div>
              {/* The one boundary crossing on the page. The plate is bled off
                  the end margin and hung up out of its own section into the
                  quiet ground at the foot of the field, so the two sections
                  overlap instead of meeting on a hard horizontal edge. The
                  lift is off below `md`, where the label stacks above it and
                  there is nothing beside the plate to cross. */}
              <PieceFigure
                piece={pieces[0]}
                scale="plate"
                sizes="(min-width:768px) 62vw, 100vw"
                className="bleed-e lift [--lift:0rem] md:min-w-0 md:flex-1 md:[--lift:6rem] xl:[--lift:9rem]"
              />
            </div>

            {pieces.length > 1 ? (
              <div className="mt-[var(--band-l)] grid items-start gap-x-[clamp(1rem,2.5vw,2rem)] gap-y-[var(--band-m)] lg:grid-cols-12">
                {pieces.slice(1).map((p, i) => {
                  const slot = PIECE_SLOTS[i % PIECE_SLOTS.length];
                  return (
                    <PieceFigure
                      key={p.slug}
                      piece={p}
                      scale="piece"
                      sizes={slot.sizes}
                      className={`${slot.stack} ${slot.span} ${slot.offset}`}
                    />
                  );
                })}
              </div>
            ) : null}
          </div>
        </section>
      ) : null}

      <Footer />
    </main>
  );
}

/* ------------------------------------------------------------- the field -- */

/**
 * How wide a case may be set, before anything else is decided.
 *
 * This is Diana's own ranking of the work, which is already in the data, and it
 * is the only defensible answer to "why is this one bigger". The alternative —
 * one width for everything — is the equal grid, and the alternative to *that* —
 * width by whim — is what makes a page look arbitrary rather than edited.
 */
const TIER_WIDTH: Record<Tier, number> = { flagship: 66, hero: 66, strong: 48, archive: 34 };

/**
 * One scene in the sequence of cases.
 *
 * Six of them, cycled. Six divides none of the collection sizes on either page
 * — /design runs 5, 5, 3, 1, 1 and /art runs 2, 2, 1 — and the cycle is never
 * reset, so no collection opens on the shape the collection above it opened on.
 *
 * A slot does not set the picture's width outright. It takes a `share` of what
 * the project's tier already allows, which is what stops two adjacent cases of
 * the same tier from coming out the same size: five branding projects all
 * ranked "strong" land at 45%, 35%, 44%, 28% and 32% of the row because they
 * fall on different slots. Everything else here varies for the same reason —
 * which side the picture is on, how far below the last scene it starts, how
 * large its name is set, how far it is indented once the row collapses.
 */
interface CaseSlot {
  /** Picture at the end of the row rather than the start. */
  flip: boolean;
  /** Fraction of the tier's allowance this scene takes. Never above 1. */
  share: number;
  /** The name's column, packed against the picture and aligned to its foot. */
  caption: string;
  /** Interval above this scene. */
  gap: string;
  /** Indent on the narrow layout, where the row collapses to one column. */
  stack: string;
  /**
   * Rung for the project name. Two rungs are in play — `--display-s` on the
   * scenes that take most of the row and `--display-xs` on the small ones —
   * and both sit under the collection heading's `--display-m`, so a project's
   * name can never be mistaken for the name of the collection it is filed in.
   */
  title: string;
  /** May run off the page edge — granted only if the file can carry it. */
  bleed: boolean;
  sizes: string;
}

const CASE_SLOTS: CaseSlot[] = [
  {
    flip: false,
    share: 0.95,
    caption: "md:w-[28%]",
    gap: "mt-[var(--band-l)]",
    stack: "",
    title: "var(--display-s)",
    bleed: true,
    sizes: "(min-width:768px) 63vw, 100vw",
  },
  {
    flip: true,
    share: 0.74,
    caption: "md:w-[34%]",
    gap: "mt-[var(--band-xl)]",
    stack: "ms-[14%] md:ms-0",
    title: "var(--display-xs)",
    bleed: false,
    sizes: "(min-width:768px) 49vw, 86vw",
  },
  {
    flip: false,
    share: 0.92,
    caption: "md:w-[30%]",
    gap: "mt-[var(--band-m)]",
    stack: "me-[18%] md:me-0",
    title: "var(--display-xs)",
    bleed: false,
    sizes: "(min-width:768px) 61vw, 82vw",
  },
  {
    flip: true,
    share: 0.84,
    caption: "md:w-[26%]",
    gap: "mt-[var(--band-l)]",
    stack: "",
    title: "var(--display-s)",
    bleed: true,
    sizes: "(min-width:768px) 56vw, 100vw",
  },
  {
    flip: false,
    share: 0.66,
    caption: "md:w-[40%]",
    gap: "mt-[var(--band-xl)]",
    stack: "ms-[22%] md:ms-0",
    title: "var(--display-xs)",
    bleed: false,
    sizes: "(min-width:768px) 44vw, 78vw",
  },
  {
    flip: true,
    share: 0.88,
    caption: "md:w-[30%]",
    gap: "mt-[var(--band-m)]",
    stack: "me-[10%] md:me-0",
    title: "var(--display-s)",
    bleed: false,
    sizes: "(min-width:768px) 58vw, 90vw",
  },
];

/**
 * One case: the picture, its name beside it, one label at the picture's foot.
 *
 * Two ceilings meet on the picture and the lower one wins. The first is the
 * composition's — the project's tier, thinned by the slot's share. The second
 * is the asset's sharpness cap (lib/display-caps): Zad exists at 5184px and can
 * hold anything the page offers it, the logofolio mark exists at 141px and is
 * an artefact the width of a hand, with the rest of its row left as ground.
 * Widening it would blur it, and that is not a trade this page makes.
 *
 * Both ceilings ride on custom properties rather than on generated class names,
 * because a class assembled from a variable is invisible to the compiler and
 * would simply not exist in the stylesheet.
 *
 * The name is packed against the picture — flex puts the two adjacent and lets
 * the leftover fall to the far margin — and aligned to the picture's foot, so
 * it reads as attached to the image rather than as the far column of a row.
 * The whole scene is the link: this site's control shape is the bracket link,
 * which cannot be nested inside another anchor, and globals.css is explicit
 * that a circular ring button is the reference's brand rather than ours. A
 * picture that is entirely clickable needs no widget stuck to its corner.
 */
function CaseScene({
  project,
  slot,
  className,
}: {
  project: Project;
  slot: CaseSlot;
  className: string;
}) {
  const entry = asset(project.cover.key);
  const cap = maxDisplayCss(entry.width, project.cover.placement ?? "editorial");
  const share = Math.round(TIER_WIDTH[project.tier] * slot.share * 10) / 10;
  /* A picture only earns the page edge if it is big enough that running off it
     reads as a decision. Below that the negative margin just nudges a small
     rectangle sideways. */
  const runsOff = slot.bleed && cap >= 700;
  /*
   * One cover in the set is not a photograph of work — it is the work: the
   * Logofolio's cover is a 141px logo file, and its record already says it
   * belongs on a dark ground. Printed straight onto bone at its true size a
   * light mark is close to invisible, and enlarging it is the one thing the cap
   * exists to forbid. So a mark gets what a mark gets in a catalogue: a plate
   * to sit on, with the specimen centred at its own size and the rest air.
   */
  const isMark = cap < 200;
  const plate = isMark ? Math.round(cap * 3.4) : cap;
  /*
   * The name hangs at the picture's foot, which is where a caption belongs and
   * where the eye leaves the image. A column-shaped asset breaks that: the
   * Icekadenya sheet is two and a half times taller than it is wide, so its
   * foot is most of a screen below its head and the type would sit alone at the
   * bottom of a very long empty margin. Those get their name against the middle
   * of the picture instead, which is the only place on a tall object that is
   * beside anything.
   */
  const isColumn = entry.height / entry.width > 1.8;

  return (
    <TransitionLink href={hrefOf(project)} data-cursor="view" className={`group block ${className}`}>
      <div
        className={`md:flex md:gap-[clamp(1.5rem,4vw,4rem)] ${
          isColumn ? "md:items-center" : "md:items-end"
        } ${slot.flip ? "md:flex-row-reverse" : ""}`}
      >
        <div
          /*
           * No `w-full` below `md`, deliberately. The phone indents are
           * percentage inline margins, and a percentage margin resolves against
           * the containing block — so `width: 100%` plus `margin-inline-start:
           * 22%` makes a box 122% of its parent and pushes 57px of horizontal
           * overflow into the root scrolling box. A block element with `width:
           * auto` fills whatever the margins leave, which is what was meant.
           */
          className={`max-w-[var(--case-plate)] md:w-[var(--case-w)] md:shrink-0 ${slot.stack} ${
            runsOff ? (slot.flip ? "bleed-e" : "bleed-s") : ""
          }`}
          style={
            {
              "--case-cap": `${cap}px`,
              "--case-plate": `${plate}px`,
              "--case-w": `min(${share}%, ${plate}px)`,
            } as CSSProperties
          }
        >
          {/* The reveal is off here on purpose: the animation system owns how
              many hooks this page renders, and the cases were rows of type
              before, carrying none. The scenes read finished without it, which
              is the standing requirement anyway. */}
          {isMark ? (
            <div
              className="flex justify-center px-[clamp(2rem,5vw,4rem)] py-[clamp(2.5rem,6vw,4.5rem)]"
              style={{
                background: project.scene === "dark" ? "var(--ink)" : "var(--bone-soft)",
              }}
            >
              <Img
                media={project.cover}
                sizes={slot.sizes}
                reveal={false}
                className="w-full max-w-[var(--case-cap)]"
                imgClassName="motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.02]"
              />
            </div>
          ) : (
            <Img
              media={project.cover}
              sizes={slot.sizes}
              reveal={false}
              imgClassName="motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.02]"
            />
          )}
        </div>
        {/* text-end only on flipped rows, so the name always sits against the
            picture rather than against the far margin. Both are logical and
            mirror with the document. */}
        <div className={`mt-5 min-w-0 md:mt-0 ${slot.caption} ${slot.flip ? "md:text-end" : ""}`}>
          <h3 className="display" style={{ fontSize: slot.title }}>
            <T en={project.title} ar={project.titleAr ?? project.title} />
          </h3>
          {/*
           * Discipline, and the year when the record has one.
           *
           * The client column is gone. On most of these records it repeats the
           * project name back at the reader — Icekadenya, ACKD Consult, Qahwat
           * Bin Zaid — and on the rest it is a full organisation name carrying
           * both scripts at once ("مؤسسة فلسطين الدولية — Palestine
           * International Institution"), which is exactly the ornamental
           * bilingual doubling that is not allowed to sit beside a Latin title.
           * The discipline goes through terms.ts and so switches cleanly with
           * the interface. The whole client line is on the case page, where
           * there is room to set it properly.
           */}
          <p className="meta mt-3 opacity-65">
            <T en={project.type} ar={disciplineAr(project.type)} />
            {project.year ? <> · {project.year}</> : null}
          </p>
        </div>
      </div>
    </TransitionLink>
  );
}

/* ---------------------------------------------------------- the pieces --- */

/**
 * The plan for the tail of the pieces.
 *
 * Written out slot by slot instead of looped through one card size. Sparse
 * auto-flow resolves the rows from these column ranges, which lands one piece
 * alone in the first row, three in the second and two in the third — a field
 * that gets denser and then opens again, rather than three even shelves. Each
 * slot also carries an offset off its own row line so nothing in a row starts
 * at the same height, and one slot bleeds off the start edge to answer the
 * opening plate bleeding off the other one.
 *
 * Pieces keep their data order — slot n takes piece n — and the list cycles, so
 * an eighth piece lands somewhere composed rather than breaking the field.
 */
interface PieceSlot {
  /**
   * Below `lg` the field collapses to one column, where the same six frames
   * would come out as six identical full-width images — the card grid again,
   * stacked. Each slot therefore also carries an indent off one page edge, so
   * the phone reads as a column of different objects rather than a feed.
   */
  stack: string;
  /** Column range from `lg` up. Sparse auto-flow resolves the rows. */
  span: string;
  /** Offset off the row line. */
  offset: string;
  sizes: string;
}

const PIECE_SLOTS: PieceSlot[] = [
  { stack: "", span: "lg:col-start-4 lg:col-span-5", offset: "", sizes: "(min-width:1024px) 40vw, 92vw" },
  { stack: "me-[22%] lg:me-0", span: "lg:col-start-2 lg:col-span-3", offset: "lg:mt-[10vh]", sizes: "(min-width:1024px) 24vw, 72vw" },
  { stack: "ms-[26%] lg:ms-0", span: "lg:col-start-6 lg:col-span-2", offset: "lg:mt-[26vh]", sizes: "(min-width:1024px) 16vw, 68vw" },
  { stack: "me-[10%] lg:me-0 lg:ms-auto", span: "lg:col-start-9 lg:col-span-4", offset: "lg:mt-[4vh]", sizes: "(min-width:1024px) 32vw, 84vw" },
  { stack: "bleed-s me-[15%] lg:me-0", span: "lg:col-start-1 lg:col-span-3", offset: "", sizes: "(min-width:1024px) 26vw, 92vw" },
  { stack: "ms-[20%] lg:ms-auto", span: "lg:col-start-6 lg:col-span-3", offset: "lg:mt-[18vh]", sizes: "(min-width:1024px) 24vw, 76vw" },
];

/**
 * One piece, at the largest size its own file can carry.
 *
 * The `max-inline-size` is the asset's sharpness cap (lib/display-caps), which
 * is why the scale here varies for a reason rather than for effect: the
 * national-day composite exists at 3347px and can hold a plate, the launch
 * poster exists at 595px and is an artefact. Forcing them into one grid cell
 * would have meant either blurring the small ones or shrinking the large one.
 * The caption inherits the same width, so every caption's measure is set by
 * the picture it belongs to and no two are alike.
 */
function PieceFigure({
  piece,
  scale,
  sizes,
  className,
}: {
  piece: Project;
  scale: "plate" | "piece";
  sizes: string;
  className: string;
}) {
  const entry = asset(piece.cover.key);
  const cap = maxDisplayCss(entry.width, piece.cover.placement ?? "editorial");
  return (
    <figure className={className} style={{ maxInlineSize: `${cap}px` }}>
      <Img media={piece.cover} sizes={sizes} />
      {/* The hairline this used to hang from is gone. Seven pictures each
          sitting on its own rule turned a scattered field back into a set of
          filing cards; the caption is close enough to its picture to belong to
          it without being ruled off from it. */}
      <figcaption className="mt-4">
        {/* Client names go through withArabic because an Arabic run inside a
            Latin line needs its own bdi or the punctuation around it reorders.
            Guarded because `client` is optional on Project. */}
        <p className="meta opacity-65">
          {piece.client ? <>{withArabic(piece.client)} · </> : null}
          <T en={piece.type} ar={disciplineAr(piece.type)} />
        </p>
        <h3
          className="display mt-2"
          style={{ fontSize: scale === "plate" ? "var(--display-s)" : "var(--display-xs)" }}
        >
          <T en={withArabic(piece.title)} ar={piece.titleAr ?? withArabic(piece.title)} />
        </h3>
        <p className={`mt-2 opacity-65 ${scale === "plate" ? "measure-tight text-base" : "text-sm"}`}>
          <T en={withArabic(piece.tagline)} ar={withArabic(piece.taglineAr ?? piece.tagline)} />
        </p>
      </figcaption>
    </figure>
  );
}
