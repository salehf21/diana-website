import { AmmanClock } from "@/components/AmmanClock";
import { Chapter } from "@/components/Chapter";
import { ClientLoop } from "@/components/ClientLoop";
import { Footer } from "@/components/Footer";
import { HeroStitch } from "@/components/HeroStitch";
import { Img } from "@/components/Media";
import { StitchFluidField } from "@/components/StitchFluidField";
import { T, U } from "@/i18n/T";
import { TransitionLink } from "@/components/TransitionLink";
import { authored, authoredSrcSet } from "@/data/assets";
import { HEADLINE, HEADLINE_AR, TEACHING_STREAMS } from "@/data/cv";
import { CATEGORIES, FEATURED, casesIn, projectBySlug } from "@/data/projects";

/**
 * Hero liquid: finer and much sparser than the field's defaults. It is a
 * ground here, not the subject — the photograph's own stitches are drawn over
 * it, and two dense X lattices on top of each other read as noise.
 * Module-level so its identity is stable across renders (see the component).
 *
 * FROZEN. These are the field's animation configuration and are not design
 * parameters; the composition below works around them, not the other way round.
 */
const HERO_LIQUID = {
  // Deliberately coarse — roughly three times the raster's 26px cell. Two
  // lattices at the same scale beat into moiré and the liquid's motion becomes
  // unreadable; at this size it is obviously a second, slower layer, and a
  // stroke of the pointer visibly drags it across the photograph's stitches.
  gridScale: 11,
  thickness: 0.045,
  arm: 0.33,
  // Sparse: most of the frame stays the hero as it was.
  densityFloor: 0.86,
  densityCeiling: 0.46,
  idleDrift: 0.02,
  displacementStrength: 1.15,
  stretch: 24,
};

/**
 * Where the liquid is allowed to be.
 *
 * The field itself is untouched — same shader, same solver, same tuning. What
 * changed is that it no longer fills the frame. Covering the whole hero at an
 * even opacity turned a fluid simulation into wallpaper: the eye read a
 * repeating lattice, the photograph beneath it disappeared, and the pointer's
 * effect had nothing to be measured against. Masked into the upper end corner
 * it becomes a *region* of the composition — the type sits in cleared ground
 * beside it, the Wadi Rum photograph reads through where the mask falls away,
 * and a stroke of the pointer is legible because there is a boundary to drag
 * the lattice across.
 */
const LIQUID_MASK =
  "radial-gradient(118% 92% at 82% 18%, #000 0%, #000 34%, rgb(0 0 0 / 0.55) 62%, transparent 88%)";

export default function Home() {
  const design = CATEGORIES.design;
  const art = CATEGORIES.art;
  const designCover = projectBySlug("kitco-kettle-cooked");
  const artCover = projectBySlug("it-grows-within");
  const designCount = casesIn("design").length;
  const artCount = casesIn("art").length;

  return (
    <main id="main">
      {/* 1 · Hero — one composition in two layers of the same mark, plus type.
          The liquid stitch field is the ground; the Wadi Rum photograph is sewn
          into it as X-stitches that resolve toward photography on scroll.

          The name is set low and against the start margin rather than centred
          in the frame, and the lede hangs off its last line at the far end of
          the measure. A hero whose three rows are evenly distributed down the
          middle is the shape every generated page arrives in; this one is
          weighted to one corner and leaves the diagonal open. */}
      <section
        data-bg="dark"
        data-snap
        className="relative min-h-svh overflow-hidden"
        aria-label="Introduction"
      >
        {/* The mask lives on a wrapper, not on the field: the field component
            is frozen and takes no style prop, and the shape of the region is a
            compositional decision that belongs to this page anyway. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{ maskImage: LIQUID_MASK, WebkitMaskImage: LIQUID_MASK }}
        >
          <StitchFluidField
            opaque={false}
            field={HERO_LIQUID}
            className="absolute inset-0 overflow-hidden opacity-60"
          />
        </div>
        <HeroStitch />
        {/* Readability scrim, shaped to the composition rather than to the
            frame. Two layers doing two jobs: a short vertical wash that carries
            the meta rows at the very top and bottom edges, and a diagonal that
            deepens the corner the name occupies. Between them the upper end of
            the frame is left open, so the stitch field is a picture rather than
            something seen through glass — the flat 72 %-to-78 % wash this
            replaces protected the type by hiding the work. */}
        <div
          aria-hidden="true"
          className="absolute inset-0"
          style={{
            background: [
              "linear-gradient(190deg, rgb(26 22 20 / 0.62) 0%, rgb(26 22 20 / 0.1) 18%, rgb(26 22 20 / 0) 34%)",
              "linear-gradient(to top, rgb(26 22 20 / 0.9) 0%, rgb(26 22 20 / 0.55) 18%, rgb(26 22 20 / 0) 46%)",
              "radial-gradient(74% 58% at 12% 88%, rgb(26 22 20 / 0.72) 0%, rgb(26 22 20 / 0) 100%)",
            ].join(","),
          }}
        />
        <div
          className="relative z-10 grid min-h-svh grid-rows-[auto_1fr_auto] px-[var(--page-pad)] pt-28 pb-7"
          style={{ color: "var(--bone)", textShadow: "0 1px 18px rgb(26 22 20 / 0.55)" }}
        >
          {/* One line, one language. The Arabic «فن · تصميم» that used to sit at
              the far end of this row was a decoration rather than a reading:
              it put both scripts on screen at once and said, in Arabic, less
              than the English line beside it already said. The site switches
              language wholesale, so the eyebrow switches with it. */}
          <div className="meta" data-reveal="fade">
            <U k="artistDesignerMaker" />
          </div>

          <div className="grid items-end gap-y-8 pb-[clamp(1.5rem,7vh,5rem)] lg:grid-cols-[minmax(0,1fr)_auto] lg:gap-x-[7vw]">
            <h1
              className="display display-heavy"
              style={{
                fontSize: "var(--display-xl)",
                // Futura's D carries a left side bearing that leaves the name
                // looking indented next to the meta row above it. Pulling the
                // block back by that bearing optically aligns the stem with the
                // page margin, which is the whole point of a margin.
                //
                // Physical, not logical, and deliberately so: the bearing is on
                // the left of the letterform whichever way the page runs, and
                // her name is Latin in both languages. In RTL the block is
                // end-aligned, so a negative left margin only widens the box
                // and moves nothing.
                marginLeft: "-0.055em",
              }}
            >
              <span data-reveal="chars">Diana</span>
              <br />
              <span data-reveal="chars">Habashneh</span>
            </h1>
            {/* Hung off the name's last baseline at the far end of the measure,
                not stacked under it: the gap between the two is the composition. */}
            <p
              className="measure-tight leading-relaxed lg:pb-[0.9em] lg:text-end"
              style={{ fontSize: "var(--text-l)" }}
              data-reveal="lines"
            >
              <T en={HEADLINE} ar={HEADLINE_AR} />
            </p>
          </div>

          {/* The rule is the composition here, not the two labels on it: it
              runs the full measure and closes the frame the name sits in. */}
          {/* The foot of the hero carries what the hero was missing: where the
              work is. Two disciplines and their real counts, each a way in, so
              the first screen says what this practice consists of instead of
              only who it belongs to. The counts are read off the project record
              — they are facts, not a statistics band, and there is nothing here
              that is not already elsewhere on the site. */}
          <div
            className="meta rule-t flex flex-wrap items-baseline justify-between gap-x-8 gap-y-3 pt-3.5 opacity-85"
            data-reveal="fade"
          >
            <span className="flex flex-wrap items-baseline gap-x-6 gap-y-2">
              <TransitionLink href="/design" className="line-link">
                <T en={design.title} ar={design.titleAr} />{" "}
                <span className="numeral opacity-55">{designCount}</span>
              </TransitionLink>
              <TransitionLink href="/art" className="line-link">
                <T en={art.title} ar={art.titleAr} />{" "}
                <span className="numeral opacity-55">{artCount}</span>
              </TransitionLink>
              <TransitionLink href="/about" className="line-link opacity-70">
                <U k="theTeachingPractice" />
              </TransitionLink>
            </span>
            <span className="flex items-baseline gap-6">
              <AmmanClock />
              <span aria-hidden="true">
                <U k="scrollDown" />
              </span>
            </span>
          </div>
        </div>
      </section>

      {/* 2 · Clients, partners and institutions — two rows, opposite ways.
          Directly under the hero, sharing its ink, so the archive reads as the
          hero's own footing rather than as a separate band.

          `paper-quiet` on the wrapper rather than on the loop: ClientLoop is
          frozen and owns its own `[data-bg]` section, but `--paper-scene`
          inherits, so the stock can be brought forward from outside without
          touching it. This is the one band on the page that is nothing but
          ground and marks — the hero's ink handing over to a sheet, with the
          fibre visible in the gaps between the logos rather than a flat black
          strip that reads as a gap in the page. */}
      <div className="paper-quiet">
        <ClientLoop scene="dark" flush />
      </div>

      {/* 3 · The two doors, as two scenes rather than two bands.

          Each door was a small numbered caption ("01 — 15 cases", numeral,
          hairline, numeral) over a heading over a paragraph over a link, beside
          a picture in the other column — the same five rungs twice, which is
          the alternating-band template and also the row-list the client threw
          out. What a door needs is the work at scale and the word you are being
          asked to walk through.

          So: Design is a plate that runs the full width of the page with the
          word crossing its foot, Art is a portrait held off the start edge with
          the word set low in the open ground beside it. Different framing,
          different weight, different amount of air — design is fifteen
          commissioned cases, art is a smaller body of work made to be stood
          inside, and the composition says so before the counts do.

          paper-quiet: this is the largest expanse of empty ground on the site,
          and empty ground is where a sheet should be allowed to show its own
          surface rather than pretending to be a blank screen. */}
      <section
        data-bg="light"
        aria-label="Design and Art"
        className="paper-quiet relative px-[var(--page-pad)] pt-[var(--band-l)] pb-[var(--band-xl)]"
      >
        {designCover ? (
          <TransitionLink href="/design" data-cursor="view" className="group block">
            {/* The count sits immediately above the plate it counts. It is the
                only number left on the page and it is a fact, not a section
                index. */}
            <p className="meta opacity-75" data-reveal="fade">
              <span className="numeral">{designCount}</span> <U k="cases" />
            </p>
            <div className="bleed-x relative mt-4">
              <Img
                media={designCover.cover}
                sizes="100vw"
                reveal={false}
                className="h-[44svh] sm:h-[54svh] lg:h-[76svh]"
                imgClassName="transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />
              {/* The plate dissolves into the sheet over its bottom edge so the
                  word can cross it in one ink. A scrim panel behind the type
                  would have done the same job and drawn a box while doing it. */}
              <div
                aria-hidden="true"
                className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
                style={{
                  background:
                    "linear-gradient(to top, rgb(236 227 211) 0%, rgb(236 227 211) 30%, rgb(236 227 211 / 0) 100%)",
                }}
              />
            </div>
            {/* The word and the line that qualifies it sit on one baseline
                rather than the line hanging a band below the word — stacked,
                they left a whole empty strip across the middle of the sheet
                with a sentence marooned at the end of it. */}
            {/* A flex row, not a two-column grid. The grid gave the word a
                column of its own and "Design" filled a third of it, so the line
                that qualifies it ended up marooned half a page away with dead
                sheet between them — the "information spread across extremely
                distant columns" the client rejected. Laid out as a row they sit
                on one baseline, a breath apart, and the void is where it should
                be: after them, not between them. */}
            <div
              className="lift lg:flex lg:items-end lg:gap-x-[clamp(2rem,4vw,4.5rem)]"
              style={{ "--lift": "clamp(1rem,5vh,4.5rem)" } as React.CSSProperties}
            >
              <h2
                className="display display-heavy leading-[0.86] lg:shrink-0"
                style={{ fontSize: "var(--display-l)" }}
              >
                <T en={design.title} ar={design.titleAr} />
              </h2>
              <div className="mt-[var(--band-s)] lg:mt-0 lg:max-w-[24rem] lg:pb-2">
                <p className="measure-tight opacity-70" style={{ fontSize: "var(--text-l)" }}>
                  <T en={design.lead} ar={design.leadAr} />
                </p>
                <span className="line-link meta mt-7 inline-block" data-reveal="fade">
                  <U k="enter" />
                </span>
              </div>
            </div>
          </TransitionLink>
        ) : null}

        {artCover ? (
          <TransitionLink
            href="/art"
            data-cursor="view"
            className="group mt-[var(--band-xl)] block"
          >
            <div className="bleed-s lg:w-[44%]">
              <p className="meta ps-[var(--page-pad)] opacity-75" data-reveal="fade">
                <span className="numeral">{artCount}</span> <U k="cases" />
              </p>
              <Img
                media={artCover.cover}
                sizes="(min-width:1024px) 46vw, 100vw"
                reveal={false}
                className="mt-4 h-[54svh] sm:h-[60svh] lg:h-[82svh]"
                imgClassName="transition-transform duration-[1100ms] ease-[cubic-bezier(.16,1,.3,1)] group-hover:scale-[1.04]"
              />
            </div>
            {/* Set against the middle of the picture and clear of it, in the
                ground the picture leaves open. Nothing overlaps here: the air
                around the plate is the composition, which is the argument art
                gets and design does not. Held any lower it stopped being air
                and became an empty quadrant with a word at the bottom of it. */}
            <div className="relative z-[2] mt-[var(--band-s)] lg:-mt-[46vh] lg:ms-[52%] lg:w-[46%]">
              <h2 className="display leading-[0.88]" style={{ fontSize: "var(--display-m)" }}>
                <T en={art.title} ar={art.titleAr} />
              </h2>
              <p
                className="measure-tight mt-5 opacity-70"
                style={{ fontSize: "var(--text-l)" }}
              >
                <T en={art.lead} ar={art.leadAr} />
              </p>
              <span className="line-link meta mt-7 inline-block" data-reveal="fade">
                <U k="enter" />
              </span>
            </div>
          </TransitionLink>
        ) : null}
      </section>

      {/* 4 · Statement over the real rust-print fabric (DESIGN_REVISIONS §8).
          It used to be a centred paragraph in a max-width column, floating in
          the middle of its own rectangle — the single most template-shaped
          thing on the site. Now the sentence sits in an ink panel pulled up
          across the join, so the fabric's top edge is broken by the panel
          rather than ruling a line across the page. This is the one device the
          reference uses more than any other. */}
      <section data-bg="dark" className="relative" aria-label="Statement">
        <div className="absolute inset-0 opacity-30">
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={authored("igw-detail-rust", 1280)}
            srcSet={authoredSrcSet("igw-detail-rust", [640, 1280])}
            sizes="(min-width: 1024px) 1280px, 100vw"
            alt=""
            aria-hidden="true"
            className="h-full w-full object-cover"
            loading="lazy"
            decoding="async"
          />
        </div>
        <div className="relative z-10 px-[var(--page-pad)] pt-[var(--band-l)] pb-[var(--band-xl)]">
          <blockquote
            className="lift max-w-[47rem] px-[clamp(1.4rem,4vw,3.5rem)] py-[clamp(2rem,7vh,4.25rem)] lg:ms-[8%]"
            style={
              {
                "--lift": "clamp(2.5rem, 9vh, 7rem)",
                background: "var(--ink)",
              } as React.CSSProperties
            }
          >
            <p className="display" style={{ fontSize: "var(--display-m)" }} data-highlight>
              <T
                en="Iron stamps, thread, jameed and Arduino pulses — culture made tangible, from Wadi Rum to Diriyah."
                ar="أختام حديد، وخيط، وجميد، ونبضات أردوينو — ثقافة تصير ملموسة، من وادي رم إلى الدرعية."
              />
            </p>
          </blockquote>
        </div>
      </section>

      {/* 5 · Selected works — full-screen chapters, MetaFour first. */}
      {FEATURED.map((project, i) => (
        <Chapter key={project.slug} project={project} index={i} total={FEATURED.length} />
      ))}

      {/* 6 · Teaching — Diana asked for this on the landing page, and it is the
          longest-running strand of the practice.

          It arrived here as an eyebrow on a rule, then a heading, then a large
          quiet numeral labelled PROGRAMMES, then the three streams as numbered
          rows with hanging indents and a hairline under each. That is the
          programmes list the client rejected, in miniature, with a numbered
          section header on top of it.

          What is left is the photograph at scale and the three things she
          actually teaches, set as one stack of display type — no counter, no
          numerals, no rules, and no body copy under each title turning three
          lines back into three rows. The streams' full descriptions are on the
          about page, which is what the link at the foot is for. */}
      <section
        data-bg="light"
        className="paper-hushed px-[var(--page-pad)] pt-[var(--band-l)] pb-[var(--band-xl)]"
        aria-labelledby="home-teaching"
      >
        <div className="bleed-s relative lg:w-[66%]">
          <div data-reveal="media">
            <Img
              media={{
                key: "4-teaching/training-2",
                /* Same asset as the about page's workshop figure; same
                   authored description, so a screen reader hears one photograph
                   described one way wherever it appears. */
                alt: "Two participants at a workshop table working over sheets of hand-drawn comic panels, laptop open beside them",
                placement: "hero",
              }}
              sizes="(min-width:1024px) 68vw, 100vw"
              reveal={false}
              className="h-[50svh] sm:h-[58svh] lg:h-[78svh]"
            />
          </div>
          <div
            aria-hidden="true"
            className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
            style={{
              background:
                "linear-gradient(to top, rgb(236 227 211) 0%, rgb(236 227 211) 30%, rgb(236 227 211 / 0) 100%)",
            }}
          />
        </div>

        {/* `w-fit` is load-bearing, not cosmetic: `.lift` gives this heading a
            stacking context, and as a full-width block its empty end half sat
            over the streams and swallowed the link's clicks. Shrunk to its own
            ink the box stops where the type does. */}
        <h2
          id="home-teaching"
          /* max-w on the heading is a hit-testing fix, not a typographic one.
             `.lift` gives this a z-index, and the streams block below is pulled
             up 30vh into the same band — so the heading's *box*, even at
             `w-fit`, was painted over the link inside that block and swallowed
             the click. Capping the measure stops the two boxes meeting at all,
             which is a better answer than stacking one over the other. */
          className="lift display lg:w-fit lg:max-w-[56%]"
          style={
            {
              "--lift": "clamp(1rem,4.5vh,3.75rem)",
              fontSize: "var(--display-l)",
            } as React.CSSProperties
          }
        >
          <span data-reveal="chars">
            <U k="knowledgeSharing" />
          </span>
        </h2>

        {/* Lifted into the ground beside the photograph rather than left under
            the heading, which stranded a 500-pixel empty rectangle in the end
            half of the sheet. It clears the heading's measure at every width
            the display rung reaches. */}
        <div className="relative z-[3] mt-[var(--band-s)] lg:-mt-[30vh] lg:ms-[64%] lg:w-[36%]">
          {/* One paragraph, three lines. Set as type rather than as items:
              the moment they take a marker, a numeral or a rule between them
              they are a programmes list again. */}
          <p className="display leading-[1.2]" style={{ fontSize: "var(--display-s)" }}>
            {TEACHING_STREAMS.map((s) => (
              <span key={s.title} className="block" data-reveal="fade">
                <T en={s.title} ar={s.titleAr} />
              </span>
            ))}
          </p>
          <div className="mt-9" data-reveal="fade">
            <TransitionLink href="/about#teaching" className="bracket-link bracket-flush">
              <U k="theTeachingPractice" />
            </TransitionLink>
          </div>
        </div>
      </section>

      <Footer />
    </main>
  );
}
