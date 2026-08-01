import type { Metadata } from "next";

import { Footer } from "@/components/Footer";
import { Img } from "@/components/Media";
import { PageFlock } from "@/components/PageFlock";
import { T, U } from "@/i18n/T";
import { TransitionLink } from "@/components/TransitionLink";
import { withArabic } from "@/components/case/CaseChrome";
import { disciplineAr, roleAr } from "@/i18n/terms";
import { projectBySlug } from "@/data/projects";
import {
  COLLABORATIONS,
  CONTACT,
  EDUCATION,
  EXPERIENCE,
  HEADLINE,
  HEADLINE_AR,
  INTRO,
  INTRO_AR,
  RESEARCH,
  RESEARCH_AR,
  SKILLS,
  SUMMARY,
  SUMMARY_AR,
  TEACHING,
  TEACHING_STATEMENT,
  TEACHING_STATEMENT_AR,
  TEACHING_STREAMS,
  type Collaboration,
  type Programme,
} from "@/data/cv";

export const metadata: Metadata = {
  title: "About — Diana Habashneh",
  description: HEADLINE,
};

/**
 * MetaFour is the only collaboration on the CV that has a case study standing
 * behind it, and two of the four entries are work Diana did *inside* it. Read
 * as a flat list those two rows look like the other two; read against the
 * project record they are one long-running platform with a residency and an
 * exhibition hanging off it. So the list is partitioned here rather than in
 * the markup, and the collective gets the largest scene on the page.
 */
const METAFOUR = projectBySlug("metafour");
const METAFOUR_PORTRAIT = METAFOUR?.media.find((m) => m.key === "3-art-metafour/img-5267");
const METAFOUR_WORK = COLLABORATIONS.filter((c) => c.project === "metafour");
const OTHER_WORK = COLLABORATIONS.filter((c) => c.project !== "metafour");

/**
 * Indents, held as literal class strings because Tailwind has to see them —
 * an inline percentage would apply at phone widths too, where the column is
 * already too narrow to give any of it away.
 *
 * They are the page's only structural device for a run of related passages.
 * The obvious alternative — a rule between each passage, or a year column
 * ruled down the side — is exactly the ledger this page was rejected for, so
 * the run is given direction by where each passage *starts* instead of by a
 * line drawn under it.
 */
const STREAM_INDENT = ["md:ms-0", "md:ms-[9%]", "md:ms-[18%]"];
/** Five posts, alternating so the track zigzags rather than stacking flush. */
const POST_INDENT = ["lg:ms-0", "lg:ms-[26%]", "lg:ms-[8%]", "lg:ms-[30%]", "lg:ms-[4%]"];
const CONVENED_INDENT = ["md:ms-0", "md:ms-[24%]"];

/**
 * How wide one programme label is allowed to get, in `ch` of its own body
 * size.
 *
 * This has to be per-item, and measuring proved why. A single shared cap
 * (`max-w-[23ch]`) put all eight labels at exactly 227px, and eight items of
 * identical width in a wrapping row do not wrap raggedly — they pack two to a
 * line at two fixed x-positions and come out as a 2×4 table of programmes,
 * which is the dated index this page was rebuilt to lose. Ragged *bottoms*
 * (`items-start`) do not save it; the eye reads the aligned left edges.
 *
 * So the measure is derived from the label's own content: long titles are
 * allowed a wider column than short ones, and a label carrying a detail line
 * gets enough width for that line to be prose rather than a ribbon. No two
 * adjacent labels end up the same width, the wrap points fall in different
 * places on every line, and the run reads as a scatter of labels.
 */
function programmeMeasure(t: Programme): number {
  /* Coefficients are just "characters of large display type per ch of body
     type" and "characters of caption type per ch of body type", read off the
     rendered page — not tuned to any one title. */
  const byTitle = Math.round(t.title.length * 0.62);
  const byDetail = Math.round((t.detail?.length ?? 0) * 0.26);
  return Math.min(32, Math.max(15, byTitle, byDetail));
}

/**
 * A year, or a span of years, set immediately beside the thing it dates.
 *
 * This is the device that replaced the year column: every date on this page is
 * attached to its own title rather than held at the opposite margin, so it
 * needs to be spaced off that title correctly in both scripts — and that is
 * fussier than it looks. `.numeral` forces `direction: ltr` so Latin figures
 * never reorder, and `margin-inline-start` resolves against the *element's
 * own* direction, so an `ms-*` written straight onto a numeral is a left
 * margin in Arabic too and the gap lands on the far side of the year. The
 * spacing therefore sits on a wrapper that inherits the page direction, which
 * is the same trap `text-align: start` sets on a `dir="rtl"` element.
 */
function Years({ value, className = "meta numeral opacity-45" }: { value: string; className?: string }) {
  return (
    /* `whitespace-nowrap` because several of these are ranges: left to wrap,
       "2022–2024" breaks after the dash and the two halves land on different
       lines, which reads as two dates. */
    <span className="ms-3 whitespace-nowrap">
      <span className={className}>{value}</span>
    </span>
  );
}

/**
 * The case link on a collaboration, written once so both groups stay in step
 * and neither can quietly lose its route when the CV data changes.
 */
function CaseLink({ c }: { c: Collaboration }) {
  if (!c.project || !c.category) return null;
  return (
    <TransitionLink
      href={`/${c.category}/${c.project}`}
      className="bracket-link bracket-flush mt-4 inline-block opacity-70"
      data-cursor="view"
    >
      <U k="seeTheCase" />
    </TransitionLink>
  );
}

/**
 * About, composed as scenes rather than as a database.
 *
 * The previous version put seven lists on one page — dated programmes, streams,
 * posts, collaborations, publications, degrees, skills — each one a ruled index
 * with a value held at the far margin. Read together they stopped being a
 * biography and became a table of contents for a person, which is precisely
 * what the client rejected.
 *
 * What is here instead: a statement that fills the opening screen, teaching
 * carried on the two workshop photographs at real scale with the programme
 * facts demoted to labels attached to the imagery, fifteen years of studio work
 * told as five passages, MetaFour as the largest moment on the page, and the
 * publications, degrees and skills gathered into one closing column of small
 * type. Nothing is a row; nothing has a value stranded on the opposite margin;
 * there is not a single hairline drawn across this page.
 *
 * Every fact is transcribed from her CV (src/data/cv.ts) and the MetaFour case
 * (src/data/projects.ts); the CV itself is one click away.
 */
export default function About() {
  return (
    <main id="main">
      {/* ------------------------------------------------------ statement -- */}
      {/* Densest text on the site, so the flock is confined to the top band,
          nearly still, and masked out before the reading column starts — and
          the stock is hushed under it for the same reason. */}
      <section
        data-bg="light"
        className="paper-hushed relative overflow-hidden px-[var(--page-pad)]"
        style={{
          paddingTop: "calc(var(--band-xl) + 4rem)",
          /* Deep enough that the ink panel opening the next movement has
             somewhere to hang into. */
          paddingBottom: "var(--band-xl)",
        }}
      >
        <PageFlock variant="about" />
        <div className="relative z-10">
          {/* One label, attached directly to the headline it introduces. It
              used to be two labels held apart on a hairline that ran the full
              width of the page — a masthead, and the first of the six ruled
              strips this page was built from. */}
          <p className="meta opacity-55" data-reveal="fade">
            <U k="aboutDiana" /> · <T en="Diana Habashneh" ar="ديانا حباشنة" /> · <U k="amman" />
          </p>

          {/* The opening scene is this sentence and nothing else. Held to a
              measure in `ch` of its own size, so it breaks into four short
              lines at every width instead of resolving into a tidy balanced
              block. */}
          <h1
            className="display display-heavy mt-[var(--band-m)] max-w-[17ch]"
            style={{ fontSize: "var(--display-l)" }}
            data-highlight
          >
            <T en={HEADLINE} ar={HEADLINE_AR} />
          </h1>

          {/* Diana's lede and the CV summary say related things at very
              different volumes, so they are set as one indented passage that
              drops in weight rather than as two columns of equal type facing
              each other across the page. */}
          <div className="mt-[var(--band-l)] lg:ms-[16%]">
            <p
              className="leading-[1.45] lg:max-w-[38ch]"
              style={{ fontSize: "var(--text-l)" }}
              data-reveal="lines"
            >
              <T en={INTRO} ar={INTRO_AR} />
            </p>
            <p
              className="measure mt-[var(--band-m)] text-[0.95rem] leading-relaxed opacity-60"
              data-reveal="lines"
            >
              <T en={SUMMARY} ar={SUMMARY_AR} />
            </p>

            <div className="mt-[var(--band-m)] flex flex-wrap items-center gap-x-2 gap-y-3" data-reveal="fade">
              <a href={CONTACT.cv} download className="bracket-link bracket-flush" data-cursor="view">
                <U k="downloadCv" />
              </a>
              <TransitionLink href="/contact" className="bracket-link">
                <U k="getInTouch" />
              </TransitionLink>
            </div>
          </div>
        </div>
      </section>

      {/* ------------------------------------------------------- teaching -- */}
      {/* No top padding: the movement announces itself with a panel that hangs
          up across the join instead, and closes flush on a full-bleed plate.
          `flow-root` is load-bearing — with no top padding the panel's negative
          margin would collapse through the section and move the whole ink
          ground up instead of letting the panel alone cross the join. */}
      <section
        data-bg="dark"
        className="paper-quiet flow-root px-[var(--page-pad)]"
        style={{ paddingTop: 0, paddingBottom: 0 }}
        aria-labelledby="teaching"
      >
        {/* Bled to the start margin: a panel that touches the page edge is part
            of the page, one that floats inside it is a card. `w-fit` keeps it
            off-centre and asymmetric — it is as wide as its own heading, not as
            wide as the grid.

            `zIndex: 0` overrides the 2 that `.lift` sets. The lift needs to
            outrank the *previous* section, and it does — a later section paints
            over an earlier one whatever the panel's own index — but at z-index 2
            it also outranks this section's own paper layer, and a flat ink
            rectangle sitting on a textured ink ground shows its edge.

            This is the only overlap on the page. The earlier version crossed
            three joins with three near-identical panels, which turned an
            editorial device into the page's rhythm — and a rhythm is a
            template. */}
        <div
          className="lift bleed-s w-fit bg-[var(--ink)] ps-[var(--page-pad)] pe-[8vw] pt-[var(--band-m)] pb-[var(--band-m)] [--lift:clamp(3rem,8vw,7rem)]"
          style={{ zIndex: 0 }}
        >
          {/* The CV's own job title, sitting on the claim it belongs to rather
              than counting the programmes below it. The count was a plate
              number by another name. */}
          <p className="meta opacity-55" data-reveal="fade">
            <U k="leadInstructor" />
          </p>
          <h2
            id="teaching"
            className="display mt-5 max-w-[13ch]"
            style={{ fontSize: "var(--display-m)" }}
          >
            <span data-reveal="chars">
              <T en="Teaching is the practice, not a sideline." ar="التدريس هو الممارسة، لا نشاط جانبي." />
            </span>
          </h2>
        </div>

        {/* Everything the section reads is lifted over the stock. The scene
            layer is painted at z-index 1 on the section itself, so content that
            is merely in flow prints *under* the texture — the lifted panel above
            is deliberately left there, but nothing that has to be read at
            caption size is (EDITORIAL_SYSTEM.md §5). */}
        <div className="relative z-10">
          {/* The teaching statement is the large type of this movement: set two
              rungs under the heading above it, thrown to the end half of the
              page, and given a screen of its own. It was previously body copy
              in a side column with the ledger of programmes shouting beside
              it. */}
          <p
            className="mt-[var(--band-l)] leading-[1.3] lg:ms-[38%] lg:max-w-[26ch]"
            style={{ fontSize: "var(--display-s)" }}
            data-reveal="lines"
          >
            <T en={TEACHING_STATEMENT} ar={TEACHING_STATEMENT_AR} />
          </p>

          {/* What she teaches, as three passages rather than three cards or
              three ruled rows. Each starts further in than the last, so the
              group has a direction; no numerals, because a quiet large numeral
              introducing a section is the device the client named. */}
          <div className="mt-[var(--band-xl)]">
            {TEACHING_STREAMS.map((s, i) => (
              <div
                key={s.title}
                className={`mt-[var(--band-m)] max-w-[46ch] first:mt-0 ${STREAM_INDENT[i] ?? "md:ms-0"}`}
                data-reveal="fade"
              >
                <h3 className="display" style={{ fontSize: "var(--display-xs)" }}>
                  <T en={s.title} ar={s.titleAr} />
                </h3>
                <p className="mt-2 text-[0.95rem] leading-relaxed opacity-70">
                  <T en={s.body} ar={s.bodyAr} />
                </p>
              </div>
            ))}
          </div>

          {/* The programmes, attached to the photograph of one of them being
              run. They are labels now, not a dated index: the year sits against
              its own title on the same line instead of being held at the far
              margin of the page, and the group wraps to its own content widths
              so it can never settle into equal columns. */}
          <div className="mt-[var(--band-xl)] grid gap-x-[4vw] gap-y-[var(--band-l)] lg:grid-cols-12 lg:items-end">
            {/* `items-start` inside the run: only five of the eight carry a
                detail line, so the labels have different depths and the
                bottoms are left ragged rather than stretched to match. The
                widths are what actually stop the run settling into columns —
                see `programmeMeasure`. */}
            <ul className="flex flex-wrap items-start gap-x-[clamp(1.5rem,3vw,2.5rem)] gap-y-[var(--band-s)] lg:col-span-6">
              {TEACHING.map((t) => (
                <li
                  key={t.title}
                  /* As wide as its own label, not as wide as a share of the
                     column — see `programmeMeasure`. Inline because the value
                     is per-item and Tailwind can only see literal classes. */
                  style={{ maxWidth: `${programmeMeasure(t)}ch` }}
                  data-reveal="fade"
                >
                  <p className="display" style={{ fontSize: "var(--display-xs)" }}>
                    <T en={t.title} ar={t.titleAr} />
                    <Years value={t.years} />
                  </p>
                  {t.detail ? (
                    <p className="mt-1.5 text-[0.85rem] leading-snug opacity-60">
                      <T en={t.detail} ar={t.detailAr ?? t.detail} />
                    </p>
                  ) : null}
                </li>
              ))}
            </ul>

            {/* Bled off the end margin at nearly three times the width it had
                before: the photograph is the subject of this half of the
                movement, not an illustration balancing a column of text. It is
                held to half the grid rather than run full-bleed because the
                source file is only 1280px wide and would visibly soften past
                that. */}
            <figure className="bleed-e lg:col-span-6 lg:col-start-7" data-reveal="media">
              <Img
                media={{
                  key: "4-teaching/training-1",
                  alt: "A hand resting on a sheet of hand-drawn storyboard panels during a workshop",
                  placement: "hero",
                }}
                sizes="(min-width:1024px) 54vw, 100vw"
                reveal={false}
              />
              {/* Both halves come from the vocabulary the CV already settles:
                  «صناعة القصص المصوّرة» is the Arabic title of this exact
                  programme in cv.ts (TEACHING), and «لوحة القصة المصوّرة» is
                  how the same file renders "storyboard" in the Authorides
                  post. The repetition of «المصوّرة» is the cost of using the
                  settled terms rather than inventing a shorter second
                  rendering of either one. */}
              <figcaption className="caption mt-3 pe-[var(--page-pad)] text-end">
                <T
                  en="comic creation — storyboard sheet, in session"
                  ar="صناعة القصص المصوّرة — لوحة القصة المصوّرة، أثناء الجلسة"
                />
              </figcaption>
            </figure>
          </div>

          {/* Closing plate: full bleed, flush to the bottom of the section, at
              near-viewport height. The source file is 7952px wide, so this is
              the one image on the page that can carry that scale honestly. The
              height is on the wrapper around the image and not on anything
              holding type — the caption is above the plate, in flow, and can
              grow to as many lines as Arabic needs. */}
          <figure className="bleed-x mt-[var(--band-xl)]" data-reveal="media">
            {/* «ورشة», singular of the «ورش عمل» the glossary fixes — never
                «ورشة عمل الطاولة», which reads as a workshop about tables. */}
            <figcaption className="caption mb-3 px-[var(--page-pad)] text-end">
              <T
                en="workshop table — comic creation"
                ar="طاولة الورشة — صناعة القصص المصوّرة"
              />
            </figcaption>
            <div className="h-[82svh]">
              <Img
                media={{
                  key: "4-teaching/training-2",
                  alt: "Two participants at a workshop table working over sheets of hand-drawn comic panels, laptop open beside them",
                  placement: "hero",
                }}
                sizes="100vw"
                reveal={false}
                className="h-full"
              />
            </div>
          </figure>
        </div>
      </section>

      {/* ---------------------------------------------------- studio track -- */}
      <section
        data-bg="light"
        className="paper-hushed px-[var(--page-pad)]"
        style={{ paddingTop: "var(--band-xl)", paddingBottom: "var(--band-xl)" }}
        aria-labelledby="track"
      >
        {/* Read off the two ends of the record itself, not authored: the oldest
            post's start date and the newest post's end date. It is the only
            place a span is stated, and it stands beside the line it belongs to
            rather than heading a column of years. */}
        <p className="caption numeral">
          <T
            en={`${EXPERIENCE[EXPERIENCE.length - 1].from} — ${EXPERIENCE[0].to}`}
            ar={`${EXPERIENCE[EXPERIENCE.length - 1].fromAr} — ${EXPERIENCE[0].toAr}`}
          />
        </p>
        <h2 id="track" className="display mt-4 max-w-[12ch]" style={{ fontSize: "var(--display-m)" }}>
          <span data-reveal="chars">
            <U k="fifteenYears" />
          </span>
        </h2>

        {/* Fifteen years as five passages. The organisation is set large and
            the dates hang off the role line immediately under it — the year
            column that used to be ruled down the start margin is gone, and with
            it the only reason this read as an employment history rather than as
            an account of the work. The most recent post is set a rung larger
            than the four behind it.

            The bands here are `--band-l`, not the `--band-xl` a movement break
            takes. Five passages held a movement apart turned the track into
            four screens of near-empty page, which is the client's "huge empty
            spaces" in its other form. The air belongs across the measure, not
            between the posts. */}
        <div className="mt-[var(--band-l)]">
          {EXPERIENCE.map((post, i) => (
            <article
              key={post.org}
              className={`mt-[var(--band-l)] first:mt-0 ${POST_INDENT[i] ?? "lg:ms-0"}`}
              data-reveal="fade"
            >
              {/* Deliberately not bilingual. These are five registered company
                  names — I-dare for Sustainable Development, Pencilz Art
                  Studios, Authorides, MIT Group, dot.SYS | PATTERNS Design —
                  and cv.ts carries no `orgAr` for any of them because none of
                  them publishes an Arabic name. Writing one here would be
                  inventing a company's identity, which is the one thing this
                  site may never do; the role, the dates and the notes beside
                  them are the site's own words and are all translated. */}
              <h3
                className="display max-w-[18ch]"
                style={{ fontSize: i === 0 ? "var(--display-m)" : "var(--display-s)" }}
              >
                {post.org}
              </h3>
              <p className="meta mt-3 opacity-55">
                <T en={post.role} ar={post.roleAr} />
                <Years value={post.fromAr
                    ? `${post.fromAr} — ${post.toAr}`
                    : `${post.from} — ${post.to}`} className="numeral opacity-70" />
              </p>
              <div className="measure">
                {post.notes.map((n, j) => (
                  <p key={j} className="mt-5 text-[0.95rem] leading-relaxed opacity-70">
                    <T en={n} ar={post.notesAr[j] ?? n} />
                  </p>
                ))}
              </div>
            </article>
          ))}
        </div>
      </section>

      {/* ------------------------------ metafour, convened, the closing column -- */}
      <section
        data-bg="dark"
        className="paper-quiet px-[var(--page-pad)]"
        style={{
          paddingTop: "var(--band-xl)",
          /* Shallow on purpose: the footer is the same ink, so the closing
             passage and the sign-off read as one page rather than two dark
             rectangles with a seam between them. */
          paddingBottom: "var(--band-m)",
        }}
        aria-labelledby="collective"
      >
        {/* `aria-labelledby` at an sr-only heading rather than an `aria-label`,
            for the same reason the MetaFour rhythm uses one (CaseRhythms.tsx):
            an attribute cannot pass through <T>, so this section announced
            itself in English on the Arabic page. There is no visible heading
            that names the whole movement — the MetaFour h2 names only its first
            scene — so the name is carried by a hidden one, which also gives the
            section the outline entry it never had. The inactive <T> branch is
            `display: none` and therefore out of the accessibility tree, so a
            screen reader is handed exactly one language. */}
        <h2 id="collective" className="sr-only">
          <U k="metafourSection" />
        </h2>
        {/* Lifted over the stock — see the note in the teaching movement. */}
        <div className="relative z-10">
          {/* MetaFour is the flagship and now reads as one: its name is set at
              the top of the ladder, a full rung above the page's own headline,
              which makes it the largest thing on the page by some distance. The
              two plates overlap at the medium and artefact scales, and the
              collective's facts are three small labels standing beside them —
              not a definition list, and not an Arabic gloss hung under the
              Latin name. The name simply *is* Arabic when the site is. */}
          {METAFOUR && METAFOUR_PORTRAIT ? (
            <div>
              <h2 className="display" style={{ fontSize: "var(--display-xl)" }}>
                {METAFOUR.titleAr ? (
                  <T en={METAFOUR.title} ar={METAFOUR.titleAr} />
                ) : (
                  METAFOUR.title
                )}
              </h2>

              <div className="mt-[var(--band-m)] grid gap-x-[5vw] gap-y-[var(--band-m)] lg:grid-cols-12 lg:items-end">
                <div className="bleed-s lg:col-span-7">
                  <Img
                    media={METAFOUR_PORTRAIT}
                    sizes="(min-width:1024px) 32rem, 86vw"
                    reveal={false}
                    className="w-[min(32rem,86%)]"
                  />
                  {/* The poster hangs off the portrait's lower end corner. An
                      overlap is the one arrangement of two images that cannot
                      be mistaken for a two-up grid. */}
                  <Img
                    media={METAFOUR.cover}
                    sizes="(min-width:1024px) 15rem, 40vw"
                    reveal={false}
                    className="-mt-[15%] ms-[48%] w-[min(15rem,40%)]"
                  />
                </div>

                {/* No reveal on this block, deliberately. The recomposition gave
                    MetaFour a scene it did not have before, and hanging a new
                    reveal on new markup would be adding an animation to a motion
                    system that is frozen. It is the flagship: it can simply be
                    there. */}
                <div className="lg:col-span-5 lg:col-start-8 lg:pb-[8vh]">
                  <p
                    className="measure-tight leading-relaxed opacity-85"
                    style={{ fontSize: "var(--text-l)" }}
                  >
                    {/* `taglineAr` is required on every project record and has
                        been there all along; this was the one place on the page
                        reading the English field directly, so the collective's
                        one-line description stayed English on the Arabic
                        build. */}
                    <T en={METAFOUR.tagline} ar={METAFOUR.taglineAr} />
                  </p>
                  <div className="mt-[var(--band-m)] flex flex-wrap gap-x-10 gap-y-5">
                    {METAFOUR.year ? (
                      <p>
                        <span className="caption block">
                          <U k="year" />
                        </span>
                        <span className="meta numeral mt-1.5 block">{METAFOUR.year}</span>
                      </p>
                    ) : null}
                    <p className="max-w-[22ch]">
                      <span className="caption block">
                        <U k="discipline" />
                      </span>
                      <span className="meta mt-1.5 block">
                        <T en={METAFOUR.type} ar={disciplineAr(METAFOUR.type)} />
                      </span>
                    </p>
                    {METAFOUR.role ? (
                      <p className="max-w-[30ch]">
                        <span className="caption block">
                          <U k="role" />
                        </span>
                        <span className="meta mt-1.5 block">
                          <T en={METAFOUR.role} ar={roleAr(METAFOUR.role)} />
                        </span>
                      </p>
                    ) : null}
                  </div>
                </div>
              </div>
            </div>
          ) : null}

          {/* The two programmes run inside the collective, indented under the
              scene they belong to so the hierarchy is spatial rather than
              announced by a heading. The year is attached to its own title. */}
          <div className="mt-[var(--band-xl)] lg:ms-[20%]">
            {METAFOUR_WORK.map((c) => (
              <div key={c.title} className="mt-[var(--band-l)] first:mt-0" data-reveal="fade">
                <h3 className="display max-w-[20ch]" style={{ fontSize: "var(--display-s)" }}>
                  <T en={c.title} ar={c.titleAr} />
                  <Years value={c.years} />
                </h3>
                <p className="measure mt-4 text-[0.95rem] leading-relaxed opacity-70">
                  <T en={c.body} ar={c.bodyAr} />
                </p>
                <CaseLink c={c} />
              </div>
            ))}
          </div>

          {/* Everything else she convened, at half the weight and back at the
              start margin, so the run steps out again rather than continuing
              the indent and reading as a fourth level of the same list. */}
          <div className="mt-[var(--band-xl)]">
            <h2 className="meta opacity-55" data-reveal="fade">
              <U k="convened" />
            </h2>
            {OTHER_WORK.map((c, i) => (
              <div
                key={c.title}
                className={`mt-[var(--band-l)] ${CONVENED_INDENT[i] ?? "md:ms-0"}`}
                data-reveal="fade"
              >
                {/* The MetaFour group above reads `titleAr`; this one did not,
                    which left «مشروع حكايات المسرحي — ظريف الطول» and «مختبر
                    الألعاب الثقافية، اليمن» sitting unused in cv.ts while the
                    Arabic page printed their English names. Both groups now go
                    through the same field, so a title can never again be
                    translated in the data and lost in the markup. */}
                <h3 className="display max-w-[24ch]" style={{ fontSize: "var(--display-xs)" }}>
                  <T en={c.title} ar={c.titleAr} />
                  <Years value={c.years} />
                </h3>
                <p className="measure-tight mt-3 text-[0.92rem] leading-relaxed opacity-65">
                  <T en={c.body} ar={c.bodyAr} />
                </p>
                <CaseLink c={c} />
              </div>
            ))}
          </div>

          {/* ------------------------------------------ the closing column -- */}
          {/* What she has published, where she trained, and what she works in —
              the quiet tail of the page. They were three separate ruled lists,
              one of them numbered; here they are one narrow column of small
              type set off the end margin, which is where a colophon goes.
              Each run is deliberately a different shape — two citations, two
              degrees, four glossary paragraphs — so the column reads as a
              closing passage rather than as three more modules with the same
              heading-over-list silhouette. */}
          <div className="mt-[var(--band-xl)] max-w-[40rem] lg:ms-[34%]">
            <h2 className="meta opacity-55" data-reveal="fade">
              <U k="written" />
            </h2>
            {RESEARCH.map((r, i) => (
              <p key={i} className="mt-5 leading-relaxed" data-reveal="fade">
                {/* `withArabic` isolates the Arabic runs inside an English
                    citation; the Arabic citation is already one script and
                    needs no isolation, only the conference title left Latin. */}
                <T en={withArabic(r)} ar={withArabic(RESEARCH_AR[i] ?? r)} />
              </p>
            ))}

            <h2 className="meta mt-[var(--band-l)] opacity-55" data-reveal="fade">
              <U k="studied" />
            </h2>
            {EDUCATION.map((e) => (
              <p key={e.degree} className="mt-5" data-reveal="fade">
                <span className="display" style={{ fontSize: "var(--display-xs)" }}>
                  <T en={e.degree} ar={e.degreeAr} />
                </span>
                <span className="caption ms-3">
                  <T en={e.place} ar={e.placeAr} /> · <span className="numeral">{e.year}</span>
                </span>
              </p>
            ))}

            <h2 className="meta mt-[var(--band-l)] opacity-55" data-reveal="fade">
              <U k="worksIn" />
            </h2>
            {SKILLS.map((s) => (
              <p key={s.title} className="mt-5 text-[0.92rem] leading-relaxed" data-reveal="fade">
                {/* The skill name leads its own sentence rather than sitting in
                    a term column with the description opposite it. Same two
                    facts, no ledger. */}
                <span className="meta me-2.5 opacity-75">
                  <T en={s.title} ar={s.titleAr} />
                </span>
                <span className="opacity-65">
                  <T en={s.body} ar={s.bodyAr} />
                </span>
              </p>
            ))}
            {/* Same line as `CONTACT.languages`, taken from the vocabulary so
                the Arabic build says it in Arabic. */}
            <p className="caption mt-[var(--band-m)]">
              <U k="languagesValue" />
            </p>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
