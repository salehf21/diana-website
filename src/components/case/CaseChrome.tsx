import type { CSSProperties, ReactNode } from "react";

import { T, U } from "@/i18n/T";
import { disciplineAr, roleAr, type UIKey } from "@/i18n/terms";
import { asset } from "@/data/assets";
import { maxDisplayCss } from "@/lib/display-caps";
import { CATEGORIES, hrefOf, type Project, type ProjectMedia } from "@/data/projects";

import { Img } from "../Media";
import { TransitionLink } from "../TransitionLink";

/**
 * Isolate inline Arabic runs so screen readers voice them in Arabic and
 * mixed-direction punctuation stays ordered (QA a11y). Data strings remain
 * plain text; this renders them.
 */
const ARABIC_RUN = /([؀-ۿ][؀-ۿ\s،؟«»٠-٩·]*[؀-ۿ؟»])/g;

export function withArabic(text: string): ReactNode[] {
  return text.split(ARABIC_RUN).map((part, i) =>
    /[؀-ۿ]/.test(part) ? (
      <bdi key={i} lang="ar" dir="rtl">
        {part}
      </bdi>
    ) : (
      <span key={i}>{part}</span>
    ),
  );
}

/**
 * How large a case title may be set.
 *
 * The top rung is a twelve-rem statement and only a short name survives it:
 * "Zad" fills a line, while "Palestinian Diaspora Series" turns into a wall of
 * type that starts hyphenating on a phone. Fitting the rung to the name is the
 * oldest editorial reflex there is, and it has a second use here — twenty case
 * studies no longer open on the same one or two sizes, which is exactly what
 * made them read as one template with the words swapped out.
 *
 * `beside` is the second input, and it is not optional: when the cover stands
 * in the same row as the title the title has a column to fit into rather than a
 * page, and --display-xl sets "MetaFour" wider than six columns before it has
 * anywhere to break. The whole ladder steps down one rung in that case.
 */
function titleRung(title: string, beside: boolean): { size: string; heavy: boolean } {
  if (beside) {
    if (title.length <= 12) return { size: "var(--display-l)", heavy: false };
    return { size: "var(--display-m)", heavy: false };
  }
  if (title.length <= 12) return { size: "var(--display-xl)", heavy: true };
  if (title.length <= 22) return { size: "var(--display-l)", heavy: false };
  return { size: "var(--display-m)", heavy: false };
}

/**
 * The opening scene, composed from the cover's own two numbers.
 *
 * The alternative — one fixed opening for every case — is what produced the
 * page the client rejected: a title, then a metadata column stranded at the far
 * end of the sheet, then, much further down, the first picture. Here the cover
 * *is* the opening, and the only question is what shape of object it is and how
 * large its file honestly allows it to print (DESIGN_REVISIONS §2). A 5184px
 * exhibition photograph takes the full measure with the title reading directly
 * underneath it; a 141px logo export cannot be a scene at any width and stands
 * above the title like a stamp instead of being blown up soft. Between those
 * two, an upright plate hangs from the end margin with the title set against it
 * on the same bottom line, which is the arrangement that puts the small labels
 * beside the thing they label instead of across the page from it.
 */
interface Opening {
  /** Largest width this export prints sharply at, in CSS px. */
  cap: number;
  /** What the plate may actually occupy — the cap, and sometimes less. */
  maxW: string;
  plate: string;
  text: string;
  sizes: string;
  /** Title shares the row with the plate, so it must fit a column. */
  beside: boolean;
}

function openingOf(cover: ProjectMedia): Opening {
  const entry = asset(cover.key);
  const cap = maxDisplayCss(entry.width, cover.placement ?? "editorial");
  const ratio = entry.width / entry.height;

  /*
   * A plate that stands *beside* the title is also standing in front of a
   * reader who has not scrolled yet, so its height is as much of a constraint
   * as its sharpness: an ice-pop dieline is 2.5 times taller than it is wide,
   * and at four columns it ran a thousand pixels down the page, which put the
   * title below the fold with half a screen of empty ground next to it. This is
   * the same idea as the sharpness cap, applied to the other axis — the plate
   * gets whichever of the two limits is smaller, and the shape of the picture
   * decides which one binds.
   */
  const inView = `min(${cap}px, calc(76svh * ${ratio.toFixed(3)}))`;

  if (cap < 320)
    return {
      cap,
      maxW: `${cap}px`,
      plate: "md:col-span-3",
      text: "md:col-start-1 md:col-span-11",
      sizes: `(min-width:768px) ${cap}px, 50vw`,
      beside: false,
    };
  /* `ms-auto` on the upright plates for the same reason the compact rhythm
     hangs its second placement from the edge: once the caps have had their say
     a plate is often narrower than the slot it was given, and anchored to the
     end margin it still reaches the page, where a slot-start plate would float
     with air on both sides. */
  if (ratio < 0.62)
    return {
      cap,
      maxW: inView,
      plate: "md:col-start-9 md:col-span-4 md:ms-auto",
      text: "md:row-start-1 md:col-start-1 md:col-span-7",
      sizes: `(min-width:768px) ${cap}px, 78vw`,
      beside: true,
    };
  if (ratio < 1)
    return {
      cap,
      maxW: inView,
      plate: "md:col-start-7 md:col-span-6 md:ms-auto",
      text: "md:row-start-1 md:col-start-1 md:col-span-6",
      sizes: `(min-width:768px) ${cap}px, 92vw`,
      beside: true,
    };
  /* Wide *and* big enough to hold the measure: the plate is the scene and the
     title reads beneath it, the one arrangement where the picture is
     unambiguously the subject rather than an illustration next to a heading.
     No height limit here — a landscape plate across the full measure is about
     two thirds of a screen tall by construction, and the title is meant to
     arrive just below the fold. */
  if (cap >= 1100)
    return {
      cap,
      maxW: `${cap}px`,
      plate: "md:col-span-12",
      text: "md:col-start-1 md:col-span-10",
      sizes: "92vw",
      beside: false,
    };
  return {
    cap,
    maxW: `${cap}px`,
    plate: "md:col-span-5",
    text: "md:col-start-7 md:col-span-6",
    sizes: `(min-width:768px) ${cap}px, 92vw`,
    beside: true,
  };
}

/** Case-study opening: back link, the cover as a scene, title, wall label. */
export function CaseHeader({ project }: { project: Project }) {
  const open = openingOf(project.cover);
  const rung = titleRung(project.title, open.beside);

  /*
   * The facts, as the label beside a work on a wall: everything that
   * identifies the project, set together, immediately under the title, at a
   * size a person can actually read. The <dl> this replaces was four rungs
   * below the title and 58% of the page away from it in the end margin, which
   * is the "information spread across extremely distant columns" the client
   * called out, and it was set at caption size under caption-size labels,
   * which is the other half of the same complaint.
   *
   * It is a wrapping run rather than a row of equal cells on purpose: a
   * two-word discipline and a three-line role are not the same kind of thing
   * and should not be typeset into the same box.
   */
  const facts: Array<{ k: UIKey; v: ReactNode }> = [
    { k: "discipline", v: <T en={project.type} ar={disciplineAr(project.type)} /> },
  ];
  if (project.year) facts.push({ k: "year", v: <span className="numeral">{project.year}</span> });
  if (project.role)
    facts.push({ k: "role", v: <T en={project.role} ar={roleAr(project.role)} /> });
  if (project.client) facts.push({ k: "client", v: withArabic(project.client) });
  if (project.context)
    facts.push({
      k: "context",
      v: <T en={withArabic(project.context)} ar={withArabic(project.contextAr ?? project.context)} />,
    });

  return (
    /* pt-36 is functional — it clears the fixed header — so the bottom band is
       the one that carries meaning, and it is deliberately not its equal. */
    <header className="px-[var(--page-pad)] pt-36" style={{ paddingBlockEnd: "var(--band-l)" }}>
      <TransitionLink
        href={`/${project.category}`}
        className="bracket-link bracket-flush"
        data-reveal="fade"
      >
        <U k="backTo" />{" "}
        <T
          en={CATEGORIES[project.category].title.toLowerCase()}
          ar={CATEGORIES[project.category].titleAr}
        />
      </TransitionLink>

      {/* items-end is the whole composition: whatever shape the plate turns out
          to be, the title and its label finish on the plate's bottom line. The
          gap is one small band, not a display rung — the two are meant to read
          as one object, which is what stops the picture from becoming a
          decoration parked above a heading. */}
      <div className="mt-[var(--band-m)] grid gap-y-[var(--band-s)] md:grid-cols-12 md:items-end md:gap-x-[4vw]">
        <div className={open.plate} style={{ maxWidth: open.maxW }}>
          <Img media={project.cover} sizes={open.sizes} priority />
        </div>

        <div className={open.text}>
          <h1
            className={rung.heavy ? "display display-heavy" : "display"}
            style={{ fontSize: rung.size }}
          >
            <span data-reveal="chars">
              <T en={project.title} ar={project.titleAr ?? project.title} />
            </span>
          </h1>

          <div
            className="mt-[var(--band-s)] flex max-w-[42rem] flex-wrap items-baseline gap-x-8 gap-y-4"
            data-reveal="fade"
          >
            {facts.map((f) => (
              <span key={f.k} className="flex items-baseline gap-2.5">
                <span className="meta shrink-0 opacity-45">
                  <U k={f.k} />
                </span>
                <span
                  className="leading-snug opacity-90"
                  style={{ fontSize: "var(--text-m)" }}
                >
                  {f.v}
                </span>
              </span>
            ))}
          </div>
        </div>
      </div>
    </header>
  );
}

/**
 * The turn to the next case.
 *
 * It used to open on a hairline bled off both edges of the sheet, which made
 * the last thing on every case page identical to the last thing on every other
 * case page — a rule, a label, a row. The rule is gone and the label has moved
 * onto the name it belongs to, so what remains is the next page arriving: its
 * own cover, at its own proportions, hung up across the space beside its title.
 * The cover is never cropped to a uniform tile here, so the turn looks
 * different at the end of every case.
 */
export function CaseNext({ next }: { next: Project }) {
  const cap = maxDisplayCss(asset(next.cover.key).width, next.cover.placement ?? "editorial");

  return (
    <section
      className="px-[var(--page-pad)]"
      style={{ paddingBlockStart: "var(--band-xl)", paddingBlockEnd: "var(--band-l)" }}
      aria-label="Next project"
    >
      <TransitionLink
        href={hrefOf(next)}
        className="group grid gap-y-10 md:grid-cols-12 md:gap-x-[4vw]"
        data-cursor="view"
      >
        <div className="md:col-span-7">
          <span className="meta block opacity-50" data-reveal="fade">
            <T en="next" ar="التالي" />
          </span>
          {/* The nudge is "forward", so it has to follow the script: in Arabic
              the next page lies to the left, and a name that slid right on
              hover was walking back towards the one just read. */}
          <span
            className="display mt-5 block transition-transform duration-500 group-hover:translate-x-3 rtl:group-hover:-translate-x-3"
            style={{ fontSize: "var(--display-l)" }}
          >
            <T en={next.title} ar={next.titleAr ?? next.title} />
          </span>
        </div>
        {/* The lift is what makes this a join rather than another row: on a
            wide screen the plate rises back into the space beside the name. It
            resolves to zero below ~640px, where the two are stacked and any
            pull-up would simply collide. */}
        <div
          className="lift md:col-start-8 md:col-span-5"
          style={
            {
              "--lift": "clamp(0rem, 14vw - 5.5rem, 8rem)",
              maxWidth: `${cap}px`,
            } as CSSProperties
          }
        >
          <Img
            media={next.cover}
            sizes={`(min-width:768px) ${cap}px, 92vw`}
            reveal={false}
          />
        </div>
      </TransitionLink>
    </section>
  );
}

/**
 * Body paragraphs.
 *
 * Two measures and two rungs, because a case that sets every paragraph at one
 * width and one size has no way to tell a reader which passage is the way in.
 * `.measure` is the running text; `measure="tight"` with `size="l"` is the
 * lede. `pad` comes off when the caller has already applied the page margin —
 * the old default applied it a second time inside grids that were padded
 * already, which is why so many of these columns sat a margin in from where
 * they were placed.
 */
export function CaseBody({
  paragraphs,
  paragraphsAr,
  size = "m",
  measure = "wide",
  pad = true,
}: {
  paragraphs: string[];
  /* Parallel to `paragraphs`, index for index. Optional so a caller passing
     prose that has no Arabic twin still compiles and falls back visibly to
     English rather than rendering an empty column. */
  paragraphsAr?: string[];
  size?: "m" | "l";
  measure?: "wide" | "tight";
  pad?: boolean;
}) {
  return (
    <div className={pad ? "px-[var(--page-pad)]" : undefined}>
      <div className={measure === "tight" ? "measure-tight" : "measure"}>
        {paragraphs.map((p, i) => (
          <p
            key={i}
            className={
              size === "l"
                ? "mt-6 leading-[1.5] opacity-90 first:mt-0"
                : "mt-6 text-base leading-relaxed opacity-80 first:mt-0"
            }
            style={size === "l" ? { fontSize: "var(--text-l)" } : undefined}
            data-reveal="lines"
          >
            <T en={withArabic(p)} ar={withArabic(paragraphsAr?.[i] ?? p)} />
          </p>
        ))}
      </div>
    </div>
  );
}
