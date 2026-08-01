import type { CSSProperties } from "react";

import { Footer } from "@/components/Footer";
import { HorizontalProjectGallery } from "@/components/HorizontalProjectGallery";
import { Img } from "@/components/Media";
import { TransitionLink } from "@/components/TransitionLink";
import { asset } from "@/data/assets";
import {
  CATEGORIES,
  COLLECTIONS,
  hrefOf,
  projectsInCollection,
  type Project,
  type ProjectMedia,
} from "@/data/projects";
import { T, U } from "@/i18n/T";
import { disciplineAr } from "@/i18n/terms";
import { maxDisplayCss } from "@/lib/display-caps";

/**
 * A single collection, given its own page.
 *
 * The client has asked three times for Packaging to sit beside Design and Art
 * rather than inside Design. Moving it would mean moving three projects out of
 * `/design/<slug>`, and every one of those URLs is live, linked from the
 * homepage chapters, from the rail, and from the next-project link at the foot
 * of the neighbouring cases. So nothing moves: the collection keeps its place
 * in the data and gains a front door of its own, and every card on this page
 * links to the project's existing `/design/<slug>` address through `hrefOf`.
 *
 * WHY THIS IS NOT CategoryIndex
 * CategoryIndex makes three passes over a category — the rail, then every case
 * as a picture, then the single pieces — because /design holds twenty-odd
 * projects across six collections and a reader needs to be told what is there
 * before being shown it. A collection is one chapter: packaging is three cases,
 * all of them already on the rail. Repeating them underneath as a second field
 * of covers would be the same three pictures twice on one screen, which is how
 * a page starts looking generated. So the second pass here answers a different
 * question — not *what is here*, which the rail has already answered, but *what
 * each one is*. It shows a plate from inside the project rather than its cover,
 * and it prints Diana's own tagline for it, which the rail's cards have no room
 * for.
 *
 * THE WORD BEHIND THE RAIL
 * `HorizontalProjectGallery` derives the giant word it travels across from
 * `projects[0].category`. Every packaging project's category is "design", so
 * left alone that word read "Design" / «تصميم» across a page headed
 * "Packaging" — and below the pinned breakpoint it is not a background word at
 * all but a real <h2>, which put "Design" directly under the <h1> and inside a
 * section already labelled "Packaging — selected work". Two names for one
 * scene, and the wrong one was the loudest thing on the screen.
 *
 * The gallery is not frozen — scripts/qa-freeze.mjs excludes it by name, on the
 * client's instruction — so it now takes an optional bilingual `heading`, and
 * this page passes the collection's own title from the data. The derivation is
 * untouched and still the default, so /design and /art are unchanged.
 */
export function CollectionIndex({ collection }: { collection: string }) {
  /* Throwing rather than rendering an empty page, on the same principle as
     `asset()`: an unknown slug is a mistake in the route, not a state a visitor
     can reach, and it should stop the build rather than publish a page with a
     heading and nothing under it. */
  const meta = COLLECTIONS.find((c) => c.slug === collection);
  if (!meta) throw new Error(`Unknown collection: ${collection}`);
  const parent = CATEGORIES[meta.category];

  const all = projectsInCollection(collection);
  const cases = all.filter((p) => p.kind === "case");

  return (
    <main id="main">
      {/*
       * The opening.
       *
       * Deliberately quieter than a category's, and quieter in three specific
       * ways: there is no flock behind it, the section takes its height from
       * its own type rather than being held open to a fraction of the screen,
       * and the collection's note is set as a narrow column at the far margin
       * instead of indented off the statement. A chapter announces itself; it
       * does not open a volume.
       *
       * On the flock: PageFlock's variants are placements composed for one page
       * each, and the `design` box — a column down the right of the header — is
       * /design's own scene. Mounting it here would make the two pages open on
       * an identical frame, which is the template tell docs/EDITORIAL_SYSTEM.md
       * §"the freeze" and the flock's own comment both warn about. Home already
       * carries no variant for a related reason, so a page without one is
       * inside the system rather than missing something.
       */}
      <section
        data-bg="light"
        className="px-[var(--page-pad)] pt-[max(9rem,var(--band-xl))] pb-[var(--band-l)]"
      >
        {/* The register, and the way back up. The category name is the link —
            these projects live under /design and the page says so in the first
            line rather than hiding the relationship. Plain digits, not the
            catalogue numeral: a count is information, and set in the plate face
            it would become the numbered section header the client rejected. */}
        <p className="meta opacity-60" data-reveal="fade">
          <TransitionLink href={`/${meta.category}`} className="line-link">
            <T en={parent.title} ar={parent.titleAr} />
          </TransitionLink>{" "}
          · {cases.length} <U k="cases" />
        </p>
        {/* Measured in characters so the break falls in the same place as the
            type scales. `display-heavy` is tracking rather than weight (see
            globals.css) and belongs to the largest line on a page, which this
            is. */}
        <h1
          className="display display-heavy mt-[var(--band-xs)] max-w-[12ch]"
          style={{ fontSize: "var(--display-l)" }}
        >
          <span data-reveal="chars">
            <T en={meta.title} ar={meta.titleAr} />
          </span>
        </h1>
        {/* Diana's one line of orientation for the group, at the lede rung and
            pushed to the end margin, so the ground under the statement stays
            open. `ms-auto` is logical and mirrors with the document. */}
        <p
          className="measure-tight mt-[var(--band-m)] opacity-75 md:ms-auto md:w-[36%]"
          style={{ fontSize: "var(--text-l)" }}
          data-reveal="lines"
        >
          <T en={meta.note} ar={meta.noteAr} />
        </p>
      </section>

      {/*
       * The rail, used as /design and /art use it — same component, same
       * scene, no variant and no wrapper — plus the one prop a collection page
       * needs: the word it travels across is this collection's, not the
       * category's. See the note at the top of this file. Guarded on emptiness
       * because a collection with no case studies — `campaigns` is the live
       * example — would otherwise pin a screen of nothing.
       */}
      {cases.length > 0 ? (
        <HorizontalProjectGallery
          projects={cases}
          label={`${meta.title} — selected work`}
          scene="dark"
          heading={{ en: meta.title, ar: meta.titleAr }}
        />
      ) : null}

      {/*
       * The second pass: each project as one plate and one line of its own
       * prose. Hushed stock for the same reason the field on /design is hushed
       * — these are photographs and packshots, and fibre at full strength under
       * a photograph fights the photograph's own grain.
       *
       * The closing band is a continuation rather than a movement break: the
       * footer opens on a movement break of its own, and two of them stacked
       * leaves a hole at the foot of a short page.
       */}
      <section
        data-bg="light"
        className="paper-hushed px-[var(--page-pad)] pt-[var(--band-l)] pb-[var(--band-m)]"
        aria-label={`All ${meta.title.toLowerCase()}`}
      >
        <div className="relative z-10">
          {all.map((p, i) => (
            <PlateScene
              key={p.slug}
              project={p}
              slot={PLATE_SLOTS[i % PLATE_SLOTS.length]}
              className={i === 0 ? "" : PLATE_SLOTS[i % PLATE_SLOTS.length].gap}
            />
          ))}
        </div>
      </section>

      <Footer />
    </main>
  );
}

/* ------------------------------------------------------------- the plates -- */

/**
 * One scene in the run.
 *
 * Three of them, cycled, and the cycle is not a copy of the six on /design:
 * there is no tier weighting here, because a collection is a set of peers —
 * all three packaging projects are ranked "strong" in the data, so weighting by
 * tier would be arithmetic that changes nothing. What varies instead is the
 * measure the slot allows, which side the plate sits on, and how far the
 * picture is indented once the row collapses. The picture's real width is then
 * whichever is smaller: that measure, or the file's own sharpness cap.
 */
interface PlateSlot {
  /** Plate at the end of the row rather than the start. */
  flip: boolean;
  /** Share of the row the plate may take from `md` up. */
  pct: number;
  /** The prose column, packed against the plate. */
  caption: string;
  /** Interval above this scene. Never applied to the first one. */
  gap: string;
  /** Indent on the narrow layout, where the row collapses to one column. */
  stack: string;
  /** May run off the page edge — granted only if the file can carry it. */
  bleed: boolean;
  sizes: string;
}

const PLATE_SLOTS: PlateSlot[] = [
  {
    flip: false,
    pct: 58,
    caption: "md:w-[34%]",
    gap: "mt-[var(--band-l)]",
    stack: "",
    bleed: false,
    sizes: "(min-width:768px) 56vw, 100vw",
  },
  {
    flip: true,
    pct: 44,
    caption: "md:w-[30%]",
    gap: "mt-[var(--band-xl)]",
    stack: "ms-[16%] md:ms-0",
    bleed: false,
    sizes: "(min-width:768px) 42vw, 80vw",
  },
  {
    flip: false,
    pct: 50,
    caption: "md:w-[32%]",
    gap: "mt-[var(--band-l)]",
    stack: "me-[12%] md:me-0",
    bleed: true,
    sizes: "(min-width:768px) 48vw, 100vw",
  },
];

/**
 * The tallest a plate may be drawn, in CSS pixels.
 *
 * The sharpness cap answers "how wide may this file be shown", which is the
 * only question a landscape asset raises. A column-shaped one raises a second:
 * the Icekadenya sheet is 1744×4394, so at its cap of 1162px it would be nearly
 * 2,900px tall and the reader would scroll three screens of one picture. Height
 * is therefore capped too, and the width follows from it — the picture is never
 * cropped to fit, it is simply set narrower.
 */
const MAX_PLATE_HEIGHT = 880;

/**
 * One project: a plate from inside it, its name, and Diana's line about it.
 *
 * WHICH PICTURE
 * `media[0]`, not the cover. The rail above has already shown every cover, and
 * shown it cropped into the same 4:5 frame as every other project on the site;
 * printing the same file again underneath at a different size is the picture
 * twice, not a second look. The first plate in `media` is the work itself — a
 * dieline, a key visual — at its own proportions. Where a project has no `media`
 * (Icekadenya is the one in this collection) the cover is all that exists and
 * it is used, uncropped, which is already a different sight of it.
 *
 * The whole scene is the link, and only for a case: `hrefOf` produces
 * `/design/<slug>`, which exists for a case and does not exist for a single
 * piece — pieces are shown in their index and have no route. A piece therefore
 * renders as a figure with no link rather than as a link to a 404. Packaging
 * holds no pieces today; this is what stops the component from breaking the
 * first time it is pointed at a collection that does.
 */
function PlateScene({
  project,
  slot,
  className,
}: {
  project: Project;
  slot: PlateSlot;
  className: string;
}) {
  const plate: ProjectMedia = project.media[0] ?? project.cover;
  const entry = asset(plate.key);
  const cap = maxDisplayCss(entry.width, plate.placement ?? "editorial");
  const ratio = entry.height / entry.width;
  /* Only column-shaped assets are height-limited; on anything near landscape
     the sharpness cap binds first anyway and this would be arithmetic for its
     own sake. */
  const width = ratio > 1.6 ? Math.min(cap, Math.round(MAX_PLATE_HEIGHT / ratio)) : cap;
  /* A picture only earns the page edge if it is large enough that running off
     it reads as a decision rather than as a rectangle nudged sideways. */
  const runsOff = slot.bleed && width >= 700;
  /* A tall plate's foot is most of a screen below its head, so type aligned to
     it would sit alone at the bottom of a very long empty margin. Those get
     their prose against the middle of the picture instead, which is the only
     part of a column that is beside anything. */
  const isColumn = ratio > 1.8;

  const scene = (
    <div
      className={`md:flex md:gap-[clamp(1.5rem,4vw,4rem)] ${
        isColumn ? "md:items-center" : "md:items-end"
      } ${slot.flip ? "md:flex-row-reverse" : ""}`}
    >
      <div
        /*
         * No `w-full` below `md`, deliberately: the phone indents above are
         * percentage inline margins, and a percentage margin resolves against
         * the containing block — `width: 100%` plus `margin-inline-start: 16%`
         * makes a box 116% of its parent and pushes horizontal overflow into
         * the root scrolling box. `width: auto` fills whatever the margins
         * leave, which is what was meant.
         */
        className={`max-w-[var(--plate-max)] md:w-[var(--plate-w)] md:shrink-0 ${slot.stack} ${
          runsOff ? (slot.flip ? "bleed-e" : "bleed-s") : ""
        }`}
        style={
          {
            "--plate-max": `${width}px`,
            "--plate-w": `min(${slot.pct}%, ${width}px)`,
          } as CSSProperties
        }
      >
        {/* `reveal={false}` for the reason CategoryIndex gives: the animation
            system owns how many hooks a page renders, and these scenes read
            finished without one, which is the standing requirement. */}
        <Img
          media={plate}
          sizes={slot.sizes}
          reveal={false}
          imgClassName="motion-safe:transition-transform motion-safe:duration-700 motion-safe:group-hover:scale-[1.02]"
        />
      </div>

      {/* text-end only on flipped rows, so the prose always sits against the
          picture rather than against the far margin. Both are logical. */}
      <div className={`mt-5 min-w-0 md:mt-0 ${slot.caption} ${slot.flip ? "md:text-end" : ""}`}>
        <h2 className="display" style={{ fontSize: "var(--display-s)" }}>
          <T en={project.title} ar={project.titleAr ?? project.title} />
        </h2>
        {/* The tagline is why this pass exists. It is Diana's own sentence about
            the project, it is in the data in both languages, and it is the one
            thing the rail's cards cannot carry. */}
        <p
          className="measure-tight mt-4 opacity-75"
          style={{ fontSize: "var(--text-l)" }}
        >
          <T en={project.tagline} ar={project.taglineAr} />
        </p>
        {/* Discipline, and the year where the record has one. Through terms.ts,
            because `type` is a controlled label and printing it raw leaves
            English words in an Arabic line. */}
        <p className="meta mt-4 opacity-65">
          <T en={project.type} ar={disciplineAr(project.type)} />
          {project.year ? <> · {project.year}</> : null}
        </p>
      </div>
    </div>
  );

  return project.kind === "case" ? (
    <TransitionLink
      href={hrefOf(project)}
      data-cursor="view"
      className={`group block ${className}`}
    >
      {scene}
    </TransitionLink>
  ) : (
    <div className={className}>{scene}</div>
  );
}
