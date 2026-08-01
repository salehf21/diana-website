import type { CSSProperties } from "react";

import { hrefOf, type Project } from "@/data/projects";
import { T, U } from "@/i18n/T";
import { disciplineAr } from "@/i18n/terms";

import { Img } from "./Media";
import { TransitionLink } from "./TransitionLink";

type Variant = "wide" | "plate" | "mirror" | "tall";

/** Per-chapter scene shape — six chapters must not read as one template (QA §refs). */
const VARIANTS: Record<string, Variant> = {
  metafour: "wide",
  zad: "mirror",
  "it-grows-within": "plate",
  "horans-eagle": "mirror",
  "all-that-pulse": "tall",
  "rowaq-al-ordon": "plate",
};

/**
 * Each variant carries its own vertical band, its own title rung, and — the
 * part that actually separates them — its own plate height.
 *
 * The four shapes used to differ only in which side the picture sat on and how
 * wide its column was, which is the alternating-band template with extra steps.
 * What separates a full-bleed opening from a small plate held in a field of
 * empty page is *scale and air*, so scale and air are what is tabulated here.
 * The heights are viewport-relative because these are scenes: a chapter should
 * be something you arrive at, not a row you scroll past.
 */
const SHAPE: Record<
  Variant,
  { top: string; bottom: string; title: string; box: string }
> = {
  wide: {
    top: "var(--band-m)",
    bottom: "var(--band-l)",
    title: "var(--display-l)",
    box: "h-[46svh] sm:h-[56svh] lg:h-[72svh]",
  },
  mirror: {
    top: "var(--band-l)",
    bottom: "var(--band-l)",
    title: "var(--display-m)",
    box: "h-[50svh] sm:h-[58svh] lg:h-[76svh]",
  },
  plate: {
    top: "var(--band-l)",
    bottom: "var(--band-xl)",
    title: "var(--display-l)",
    box: "h-[52svh] sm:h-[60svh] lg:h-[74svh]",
  },
  tall: {
    top: "var(--band-l)",
    bottom: "var(--band-xl)",
    title: "var(--display-m)",
    box: "h-[56svh] sm:h-[64svh] lg:h-[84svh]",
  },
};

/**
 * The material pieces are physical surfaces — rust on raw cotton, thread worked
 * through cloth. They are the only plates that take the print treatment; a
 * print texture on every image is a filter, and a filter is what the paper
 * stock exists to avoid (docs/EDITORIAL_SYSTEM.md §5).
 */
const INKED = new Set(["it-grows-within", "zad"]);

/**
 * The scene's own ground colour, as a bare rgb triplet for gradient use.
 *
 * The chapter title crosses the foot of its photograph rather than sitting in a
 * column beside it, and type that crosses a boundary has to be one colour on
 * both sides of it. So the photograph is dissolved into the section's ground
 * over its bottom edge: where the title lands the image has already become the
 * page, the title is plain `currentColor` throughout, and there is no scrim
 * panel, no caption box and no boundary line anywhere in the composition.
 */
const GROUND: Record<Project["scene"], string> = {
  dark: "26 22 20",
  light: "236 227 211",
};

/** `.lift` reads this; the cast is only to satisfy the CSSProperties index. */
const lift = (v: string) => ({ "--lift": v }) as CSSProperties;

export function Chapter({
  project,
}: {
  project: Project;
  index: number;
  total: number;
}) {
  const variant = VARIANTS[project.slug] ?? "plate";
  const shape = SHAPE[variant];
  const ground = GROUND[project.scene];

  /*
   * The chapter used to open on a ruled masthead: a large quiet numeral, a
   * caption reading "plate 04 · 04/06" with an Arabic gloss inside it, and the
   * discipline and year pushed to the far end of the same hairline. That single
   * strip was three rejected devices at once — a numbered section header, a
   * table row, and both scripts on screen together — and it ran six times down
   * the page.
   *
   * What survives of it is the only part that was ever information: the
   * discipline and the year. They sit immediately above the photograph they
   * describe, at the archival size but at readable strength, because a label
   * belongs to its object and not to a column on the other side of the page.
   * The sequence position is gone entirely; a reader who wants to know which of
   * six this is can see six of them.
   */
  const label = (
    <p className="meta opacity-75" data-reveal="fade">
      <T en={project.type} ar={disciplineAr(project.type)} />
      {project.year ? <span className="numeral ms-4">{project.year}</span> : null}
    </p>
  );

  /*
   * One title, switched — not a Latin title with an Arabic line under it.
   * `<T>` renders both branches and CSS shows the one the reader chose, so an
   * Arabic reader gets «زاد» as *the* title rather than as a decoration hung
   * off the English one. Where a project has no Arabic name the Latin one
   * stands in both languages, as it does on the case pages.
   */
  const title = (
    <h2 id={`chapter-${project.slug}`} className="display" style={{ fontSize: shape.title }}>
      <span data-reveal="chars">
        <T en={project.title} ar={project.titleAr ?? project.title} />
      </span>
    </h2>
  );

  const say = (
    <div>
      <p
        className="measure-tight leading-relaxed opacity-80"
        style={{ fontSize: "var(--text-m)" }}
        data-reveal="lines"
      >
        <T en={project.tagline} ar={project.taglineAr ?? project.tagline} />
      </p>
      <div className="mt-7" data-reveal="fade">
        <TransitionLink
          href={hrefOf(project)}
          className="bracket-link bracket-flush"
          data-cursor="view"
        >
          <U k="view" />
        </TransitionLink>
      </div>
    </div>
  );

  /*
   * The plate. The clipping box has a definite height so the parallax layer
   * inside it can be taller than the frame it moves in — at equal heights a
   * scrubbed ±8 % would drag the picture off its own edge and show the section
   * through the gap. It carries no type, so the height is safe.
   */
  const media = (className: string, sizes: string, dissolve: boolean) => (
    <TransitionLink
      href={hrefOf(project)}
      className={`relative block ${className}`}
      data-cursor="view"
      aria-label={`${project.title} — view case study`}
    >
      <div className={`relative overflow-hidden ${shape.box}`}>
        <div data-parallax="8" className="absolute inset-x-0 top-[-12%] h-[124%]">
          <Img
            media={project.cover}
            sizes={sizes}
            className={`h-full w-full ${INKED.has(project.slug) ? "paper-ink" : ""}`}
          />
        </div>
        {dissolve ? (
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
            style={{
              /* Solid for the first 30 % of the fade rather than ramping from
                 the very edge: the title's cap height reaches about a third of
                 the way up the dissolve, and a ramp that starts at zero left
                 the picture ghosting through the letterforms. */
              background: `linear-gradient(to top, rgb(${ground}) 0%, rgb(${ground}) 30%, rgb(${ground} / 0) 100%)`,
            }}
          />
        ) : null}
      </div>
    </TransitionLink>
  );

  return (
    <section
      data-bg={project.scene}
      data-snap
      className="relative flex flex-col justify-center overflow-hidden px-[var(--page-pad)] lg:min-h-svh"
      style={{ paddingTop: shape.top, paddingBottom: shape.bottom }}
      aria-labelledby={`chapter-${project.slug}`}
    >
      {variant === "wide" ? (
        /* The flagship opens the sequence, so it opens at full width: the plate
           runs edge to edge and the name crosses its foot at the page margin,
           with the sentence hung off in the end half well below. */
        <>
          {label}
          <div className="mt-4">{media("bleed-x", "100vw", true)}</div>
          {/* `w-fit` is hit-testing, not typography. `.lift` is `position:
              relative; z-index: 2`, so wherever the title is raised over the
              plate its *box* — not its ink — is painted over the plate's link
              and eats the clicks under it. As a full-width block that is a dead
              strip the width of the page across the foot of the photograph.
              Shrunk to its own ink, only the letterforms overlap. */}
          <div className="lift pointer-events-none w-fit" style={lift("clamp(1rem,4.5vh,3.75rem)")}>
            {title}
          </div>
          <div className="mt-[var(--band-s)] lg:ms-[52%]">{say}</div>
        </>
      ) : variant === "mirror" ? (
        /* A diagonal. The plate bleeds off the start edge and holds the lower
           two thirds of the frame; the sentence sits high in the narrow end
           margin, a long way above the name that crosses the picture's foot.
           The obvious alternative — picture one side, title and sentence
           stacked in a column on the other — is the two-up this replaces. */
        <div className="grid lg:grid-cols-[0.72fr_0.28fr] lg:gap-x-[4vw]">
          <div className="order-1 lg:col-start-1 lg:row-start-1">
            {label}
            <div className="mt-4">
              {media("bleed-s", "(min-width: 1024px) 72vw, 100vw", true)}
            </div>
          </div>
          <div
            /* w-fit: see the wide variant — the raised box would otherwise
               cover the plate's foot right across the column. */
            className="lift pointer-events-none order-2 w-fit lg:col-start-1 lg:row-start-2 lg:ps-[7%]"
            style={lift("clamp(1rem,4.5vh,3.5rem)")}
          >
            {title}
          </div>
          {/* Dropped to roughly a third of the way down the plate rather than
              sitting at its head: at the top the end column read as an empty
              band with a sentence stranded in it, which is the void the client
              objected to. Set here, the space above and below it are both the
              picture's. */}
          <div className="order-3 mt-[var(--band-s)] lg:col-start-2 lg:row-start-1 lg:mt-0 lg:self-start lg:pt-[26vh]">
            {say}
          </div>
        </div>
      ) : variant === "tall" ? (
        /* The quietest scene on the page: a narrow portrait held at the end
           margin with most of the frame left as ground, and the name set clear
           of it in that ground. Nothing overlaps here — the air around the
           object is the whole composition, and it is what makes the wide
           chapters read as loud.

           The name is set against the middle of the portrait rather than under
           its foot. Under the foot it left the whole upper start quadrant as a
           dead rectangle: emptiness has to be *around* something, and from here
           the ground reads as the air the piece is standing in. */
        <>
          <div className="lg:ms-auto lg:w-[38%]">
            {label}
            <div className="mt-4">{media("", "(min-width: 1024px) 38vw, 88vw", false)}</div>
          </div>
          <div className="relative z-[2] mt-[var(--band-s)] lg:-mt-[42vh] lg:w-[54%]">
            {title}
            <div className="mt-[var(--band-s)]">{say}</div>
          </div>
        </>
      ) : (
        /* A plate: held inside the margins, pushed to the end and bleeding off
           that edge, so the start half of the scene is open ground. The name
           crosses the picture's bottom corner and carries on out into it. */
        <>
          <div className="lg:ms-[34%] lg:w-[66%]">
            {label}
            <div className="mt-4">
              {media("bleed-e", "(min-width: 1024px) 68vw, 100vw", true)}
            </div>
          </div>
          {/* w-fit: see the wide variant. */}
          <div className="lift pointer-events-none w-fit lg:ms-[16%]" style={lift("clamp(1rem,5vh,4.25rem)")}>
            {title}
          </div>
          <div className="mt-[var(--band-s)] lg:ms-[16%] lg:w-[44%]">{say}</div>
        </>
      )}
    </section>
  );
}
