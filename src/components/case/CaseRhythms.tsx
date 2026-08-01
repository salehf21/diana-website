import type { CSSProperties } from "react";

import { DragStrip } from "@/components/DragStrip";
/* Captions in this file are scene-specific — one photograph, one movement — so
   they go through <T> at the call site. None of them is a repeated interface
   string, which is what terms.ts and <U> are for. */
import { T } from "@/i18n/T";
import { Img } from "@/components/Media";
import { authored, authoredSrcSet, srcOf, srcSetOf, asset } from "@/data/assets";
import { maxDisplayCss } from "@/lib/display-caps";
import type { Project, ProjectMedia } from "@/data/projects";

import { CaseBody } from "./CaseChrome";
import { CaseVideo } from "./CaseVideo";

/**
 * Per-project rhythms. A project gets its own function when its material
 * demands one — not so every case looks different for the sake of it.
 * Everything else falls through to `CompactCase`, which composes itself from
 * the shape and the resolution of the pictures it is given.
 */

const m = (project: Project, suffix: string): ProjectMedia => {
  const found = project.media.find((x) => x.key.endsWith(suffix));
  if (!found) throw new Error(`media ${suffix} missing on ${project.slug}`);
  return found;
};

/**
 * The widest this asset may be printed before it goes soft (DESIGN_REVISIONS
 * §2). Every plate that is not full-bleed carries this as an inline maxWidth:
 * a grid track says how much room a picture is *allowed*, its export says how
 * much it can honestly *use*, and the smaller of the two wins. The void that
 * leaves is composition, not a gap to be filled.
 */
const capOf = (media: ProjectMedia): number =>
  maxDisplayCss(asset(media.key).width, media.placement ?? "editorial");

/** Authored full-bleed band from the DSLR crops (DESIGN_REVISIONS §13). */
function DetailBand({ name, alt }: { name: string; alt: string }) {
  return (
    <figure
      className="relative h-[52svh] overflow-hidden md:h-[70svh]"
      style={{ marginBlock: "var(--band-l) var(--band-xl)" }}
      data-reveal="media"
    >
      {/* eslint-disable-next-line @next/next/no-img-element */}
      <img
        src={authored(name, 2400)}
        srcSet={authoredSrcSet(name)}
        sizes="100vw"
        alt={alt}
        loading="lazy"
        decoding="async"
        className="h-full w-full object-cover"
        data-reveal-inner
      />
    </figure>
  );
}

/* ------------------------------------------------- MetaFour (flagship) --- */

/**
 * MetaFour is built from its own name and its own founding fact: four people,
 * four registers. Each movement takes on the look of the thing it documents —
 * the mark quiet and precise, the residency loud, the exhibition set in nothing
 * but type, the founders named at display size. The structure is not
 * transferable: it only makes sense for a collective of four.
 *
 * What has gone is the scaffolding the movements used to hang on: a hairline, a
 * large quiet 01–04 numeral and a tracked uppercase heading, four times down
 * the page. That is a numbered section header, and it read as a template no
 * matter what sat underneath it. The words that were headings are still here —
 * they are the only names these movements have — but they are now either the
 * scene itself, set at display size, or a small label standing beside the plate
 * it names, which is where a technical label belongs.
 */
const FOUNDERS = ["Aya Abu Ghazaleh", "Diana Habashneh", "SalahEddin AlQawasmi", "Zaid Abueisa"];

function MetaFour({ p }: { p: Project }) {
  /* The logo sheet is a 596px export. It can be printed sharply at 397px and
     no wider, so the mark is a small precise plate against a wide reading
     column rather than half of an even split — which is the honest reading of
     "the mark holds the whole from the corner" anyway. */
  const logo = m(p, "final-logo");
  const logoCap = capOf(logo);
  const poster = m(p, "metafour/poster");
  const posterCap = capOf(poster);
  const four = m(p, "img-5267");
  const fourCap = capOf(four);

  return (
    <div>
      {/* `aria-labelledby` rather than `aria-label` throughout this rhythm. An
          aria-label is an attribute and cannot pass through <T>, so every one
          of these movements was announcing itself in English on the Arabic
          page; pointing at the heading that is already bilingual fixes that
          without a client component, because the inactive <T> branch is
          `display: none` and is therefore out of the accessibility tree
          entirely (globals.css) — a screen reader is handed exactly one
          language. */}
      <section
        className="px-[var(--page-pad)]"
        style={{ marginBlockStart: "var(--band-l)" }}
        aria-labelledby="mf-mark"
      >
        <div className="grid items-end gap-12 lg:grid-cols-[0.75fr_1.25fr]">
          <div style={{ maxWidth: `${logoCap}px` }}>
            <Img media={logo} sizes={`(min-width:1024px) ${logoCap}px, 90vw`} />
            {/* Still the scene's name, so it stays a heading even though it is
                set as a label: deleting the numbered movement headers took the
                page's outline with them, and a section a screen reader cannot
                find is not an improvement on a section that looked templated.

                This is a *descriptive* title in the site's own voice — the
                movement is called "the mark" because it is about the mark — so
                it translates, where the two exhibition titles below it do not.
                «علامة» is the rendering terms.ts settles for the brand mark,
                and the project's own Arabic body already uses it in exactly
                this sense: «والعلامة تمسك المجموع من الزاوية». */}
            <h2 id="mf-mark" className="meta mt-3 opacity-55" data-reveal="fade">
              <T en="The mark" ar="العلامة" />
            </h2>
          </div>
          <CaseBody paragraphs={[p.body[1]]} paragraphsAr={p.bodyAr && [p.bodyAr[1]]} size="l" pad={false} />
        </div>
        {/* Latin capitals at the tracking the mark itself uses. The trailing
            letter-space is pulled back off the *end* margin rather than the
            right one, so the line stays optically flush in Arabic too.

            Untranslated on purpose, and it is not a heading: this line *is* the
            Latin half of the identity being shown, reproduced at display size —
            the body copy beside it describes the mark as "expressive Arabic
            calligraphy … with spaced geometric Latin capitals", and both halves
            are the artwork. Setting «ميتافور» here would replace the specimen
            with a caption about it. The Arabic lockup has its own name in the
            data (`titleAr`) and is what the page title and the /about scene
            already say. */}
        <p
          className="display mt-16 text-[clamp(1.6rem,7vw,6rem)] leading-none opacity-90"
          style={{ letterSpacing: "0.28em", marginInlineEnd: "-0.28em" }}
          data-reveal="fade"
        >
          METAFOUR
        </p>
      </section>

      <section
        className="px-[var(--page-pad)]"
        style={{ marginBlockStart: "var(--band-xl)" }}
        aria-labelledby="mf-transmissions"
      >
        {/* The registered title of a real exhibition programme, so it stays
            Latin in both locales — the same call cv.ts makes, where this
            residency's `titleAr` is the Latin string verbatim. Translating an
            institution's programme name would invent an Arabic identity for it
            that nobody has published. */}
        <h2
          id="mf-transmissions"
          className="display md:w-[76%]"
          style={{ fontSize: "var(--display-m)" }}
          data-reveal="fade"
        >
          [Digital] Transmissions II
        </h2>
        {/* The sentence *about* the programme is the site's voice and does
            translate. Both institutions keep the Arabic names they are known by
            and that the project data already uses (projects.ts §"names"):
            «المتحف الوطني الأردني للفنون الجميلة», «المجلس الثقافي البريطاني».
            FutureEverything has no published Arabic name, so it stays Latin,
            exactly as it does in the Arabic body copy of this same project. */}
        <p className="meta mt-6 max-w-xl opacity-60" data-reveal="fade">
          <T
            en="Residency programme with the Jordan National Gallery of Fine Arts, the British Council in Jordan and FutureEverything · 2023–2024"
            ar="برنامج إقامة فنية مع المتحف الوطني الأردني للفنون الجميلة والمجلس الثقافي البريطاني في الأردن وFutureEverything · 2023–2024"
          />
        </p>
        <div className="mt-12 grid gap-6 md:grid-cols-[1.3fr_1fr] md:items-start">
          <div style={{ maxWidth: `${posterCap}px` }}>
            <Img media={poster} sizes={`(min-width:768px) ${posterCap}px, 92vw`} />
          </div>
          <div className="md:mt-24">
            <Img media={m(p, "open-call-dt")} sizes="(min-width:768px) 40vw, 92vw" />
            {/* JARS is the residency's own acronym and stays Latin; the label
                around it is ours. */}
            <p className="meta mt-3 opacity-55">
              <T en="open call — JARS 2023–2024" ar="دعوة مفتوحة — JARS 2023–2024" />
            </p>
          </div>
        </div>
      </section>

      {/* The TechnoSketch poster is this project's cover, and the cover now
          opens the page as its first scene — printing it again here would be
          the same picture twice within one screen of scrolling. So this
          movement is the one made of nothing but its own title, which is also
          what gives the two exhibition movements different weather instead of
          the same heading-plus-plate shape twice. */}
      <section
        className="px-[var(--page-pad)]"
        style={{ marginBlockStart: "var(--band-l)" }}
        aria-labelledby="mf-technosketch"
      >
        {/* Another official exhibition title, Latin in both locales for the
            same reason as [Digital] Transmissions II — and cv.ts agrees: its
            `titleAr` is «TechnoSketch — «A Tale From The Future»», the name
            untouched with only the quotation marks localised. */}
        <h2
          id="mf-technosketch"
          className="display md:w-[84%]"
          style={{ fontSize: "var(--display-l)" }}
          data-reveal="fade"
        >
          TechnoSketch — A Tale From The Future
        </h2>
        {/* Wadi Finan Art Gallery keeps its Latin name: it is how the gallery
            signs itself, and it is the form the project's Arabic body copy
            already uses. */}
        <p className="meta mt-10 max-w-xl opacity-60 md:ms-[40%]" data-reveal="fade">
          <T
            en="Artists and cultural organisations from Jordan, Yemen and the UK · Wadi Finan Art Gallery, 2024"
            ar="فنانون ومؤسسات ثقافية من الأردن واليمن والمملكة المتحدة · Wadi Finan Art Gallery، 2024"
          />
        </p>
      </section>

      <section
        className="px-[var(--page-pad)]"
        style={{ marginBlockStart: "var(--band-xl)" }}
        aria-labelledby="mf-four"
      >
        <div className="grid items-end gap-12 lg:grid-cols-[1fr_1.1fr]">
          {/* Four names, set as four lines, with the reading that belongs to
              them directly underneath. The numbered, hairline-ruled version of
              this was a ledger of people — both the rejected device and the
              wrong reading, since nobody is first. Keeping the paragraph in
              this column rather than indenting it under the whole spread is
              what stops the portrait's height from opening a void beside two
              short lines of names. */}
          <div>
            {/* Descriptive, like "the mark": the collective is four people and
                this movement names them, so the label is the site's own voice
                and translates. The founders' names underneath do not — they are
                people, and three of the four are already on the QA allow-list
                as names that must stay in the script they sign in. */}
            <h2 id="mf-four" className="meta opacity-55" data-reveal="fade">
              <T en="The four" ar="الأربعة" />
            </h2>
            <ul className="mt-6">
              {FOUNDERS.map((name) => (
                <li
                  key={name}
                  className="display text-[clamp(1.5rem,3.6vw,2.8rem)] leading-[1.3]"
                >
                  <span data-reveal="fade">{name}</span>
                </li>
              ))}
            </ul>
            <div className="mt-10">
              <CaseBody paragraphs={[p.body[2]]} paragraphsAr={p.bodyAr && [p.bodyAr[2]]} pad={false} />
            </div>
          </div>
          <div style={{ maxWidth: `${fourCap}px` }}>
            <Img media={four} sizes={`(min-width:1024px) ${fourCap}px, 92vw`} />
          </div>
        </div>
      </section>
    </div>
  );
}

/* ------------------------------------------------------- art rhythms ---- */

function ItGrowsWithin({ p }: { p: Project }) {
  return (
    <>
      <CaseBody paragraphs={[p.body[0]]} paragraphsAr={p.bodyAr && [p.bodyAr[0]]} size="l" />
      {/* Research pair — low-res sources (960/1918px) stay inside their caps.
          Pulled off the centre line and stopped short of the end margin, so
          the two research plates read as notes pinned to a sheet rather than
          as a centred figure with equal air either side. */}
      <div
        className="grid gap-6 px-[var(--page-pad)] md:me-[18%] md:grid-cols-[0.6fr_1.5fr]"
        style={{ marginBlockStart: "var(--band-l)" }}
      >
        <Img media={m(p, "10-07-29-pm")} sizes="(min-width:768px) 22vw, 88vw" />
        <div className="md:mt-24">
          <Img media={m(p, "screenshot-2026-06-25-220320")} sizes="(min-width:768px) 46vw, 88vw" />
          {/* The Arabic run after the dash is not a translation of anything: it
              is what is written on the artboards in the photograph, so it is
              present in both locales and stays inside its <bdi> — an Arabic
              phrase quoted inside an English caption has to be isolated or the
              trailing dash reorders. Only the label in front of it is ours, and
              only that translates. «الزخارف» is the tatreez sense of motif; the
              project's Arabic body keeps «أنماط الشخوص» for the *character*
              patterns, which are the drawn figures, not the systems. */}
          <p className="meta mt-3 opacity-55">
            <T en="motif systems —" ar="أنظمة الزخارف —" />{" "}
            <bdi lang="ar" dir="rtl">
              العناصر: الغزال، النجوم، الشجر، النعامة
            </bdi>
          </p>
        </div>
      </div>
      <div
        className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[1fr_1.4fr]"
        style={{ marginBlockStart: "var(--band-xl)" }}
      >
        <Img media={m(p, "1763313879132")} sizes="(min-width:768px) 36vw, 92vw" />
        <div className="self-end">
          <CaseBody paragraphs={[p.body[1]]} paragraphsAr={p.bodyAr && [p.bodyAr[1]]} pad={false} />
        </div>
      </div>
      <DetailBand name="igw-detail-stitch" alt="Macro of cross-stitch worked over rust stains in an embroidery hoop" />
      {/* Two 3072px panels: the only pair on the page that can be printed
          large, so they are the pair that gets the width. */}
      <div className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[1.15fr_0.85fr]">
        <Img media={m(p, "img-20250721-001415071")} sizes="(min-width:768px) 52vw, 92vw" />
        <Img media={m(p, "img-20250730-115056698")} sizes="(min-width:768px) 38vw, 92vw" className="md:mt-28" />
      </div>
      <DetailBand name="igw-detail-rust" alt="Rust-printed lattice across raw cotton, full bleed" />
      <div className="px-[var(--page-pad)]">
        <div className="md:ms-[30%]">
          <CaseBody paragraphs={[p.body[2]]} paragraphsAr={p.bodyAr && [p.bodyAr[2]]} pad={false} />
        </div>
      </div>
      <div
        className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[1fr_1fr]"
        style={{ marginBlockStart: "var(--band-l)" }}
      >
        <Img media={m(p, "1763313876897")} sizes="(min-width:768px) 46vw, 92vw" />
        <Img media={m(p, "1763313880434")} sizes="(min-width:768px) 46vw, 92vw" className="md:mt-24" />
      </div>
      {/* The finished monument, on the dark ground, off the centre line: the
          caption sits under the plate on the same start edge rather than
          floating centred beneath it. */}
      <section
        data-bg="dark"
        className="px-[var(--page-pad)]"
        style={{
          marginBlockStart: "var(--band-xl)",
          paddingBlock: "var(--band-xl) var(--band-l)",
        }}
      >
        <figure className="max-h-[85svh] md:ms-[16%] md:w-[56%]" data-reveal="media">
          <Img
            media={p.cover}
            sizes="(min-width:768px) 56vw, 92vw"
            reveal={false}
            className="max-h-[85svh]"
            imgClassName="!object-contain max-h-[85svh] w-auto"
          />
        </figure>
        {/* A photographer's credit splits in two: the word "photo" is the
            site's, and translates; "William John Books" is a person, and does
            not. Latin inside an Arabic line is the same treatment the project's
            own Arabic body gives the artist it credits, «الفنانة Aya Abu
            Ghazaleh». */}
        <p className="meta mt-4 opacity-55 md:ms-[16%] md:w-[56%]">
          <T
            en="the clothespin monument — photo: William John Books"
            ar="نصب مشابك الغسيل — تصوير: William John Books"
          />
        </p>
      </section>
    </>
  );
}

function Zad({ p }: { p: Project }) {
  return (
    <>
      <div className="px-[var(--page-pad)]">
        <CaseVideo
          loopSrc="/assets/video/zad-loop.mp4"
          fullSrc="/assets/video/zad-full.mp4"
          poster="/assets/video/zad-poster.jpg"
          label="Zad exhibition film"
        />
      </div>
      <div style={{ marginBlockStart: "var(--band-l)" }}>
        <CaseBody paragraphs={[p.body[0]]} paragraphsAr={p.bodyAr && [p.bodyAr[0]]} size="l" />
      </div>
      {/*
       * The wall question as display type — text visible in the exhibition.
       * It was centred, which is the one thing an exhibition wall is not: the
       * Arabic ran the wall and the English answered it. Set at two rungs apart
       * and hung off the same margin, it reads as the wall again.
       *
       * This is the one place on the site where both scripts are on screen at
       * once, and it stays. It is not an ornamental gloss on an interface
       * string: it is a transcription of a bilingual artwork, and the project's
       * own body copy quotes it as such — "the exhibition's wall asks its
       * questions in two languages — «شو بحكي عنّا أكلنا؟ / Do we eat our
       * values?»". Translating it away in one direction or the other would be
       * editing the work rather than the website.
       *
       * So `qa-arabic.mjs` reporting "Do we eat our values?" as untranslated on
       * the Arabic build is the audit working correctly and the answer being
       * no: it is not interface copy that was missed, it is half of a
       * transcribed bilingual artwork, and it is the one line on this site that
       * is *supposed* to stay Latin while the page is Arabic. The caption under
       * the opening-night photograph further down is the opposite case — the
       * site describing a photograph in its own voice — and that one does
       * translate.
       *
       * The Arabic line carries its direction on a <bdi> rather than on the
       * paragraph, because `text-end` on an element that declares dir="rtl"
       * resolves against that element and throws the line to the opposite
       * margin — the pair has to hang off the *page's* end margin in both
       * locales, which is what makes them read as one wall.
       */}
      <div
        className="px-[var(--page-pad)]"
        style={{ paddingBlock: "var(--band-xl) var(--band-l)" }}
      >
        <div className="md:ms-[12%] md:w-[74%]">
          <p
            className="display-ar text-end"
            lang="ar"
            style={{ fontSize: "var(--display-l)", color: "var(--rust)" }}
            data-reveal="fade"
          >
            <bdi dir="rtl">شو بحكي عنّا أكلنا؟</bdi>
          </p>
          <p className="display mt-6 text-end" style={{ fontSize: "var(--display-s)" }}>
            <span data-reveal="chars">Do we eat our values?</span>
          </p>
        </div>
      </div>
      <DragStrip ariaLabel="Wadi Rum field research — drag to browse">
        {["img-5871-copy", "img-5711-copy", "img-5886-copy"].map((suffix) => (
          <div key={suffix} className="w-[80vw] shrink-0 md:w-[55vw]">
            <Img media={m(p, suffix)} sizes="(min-width:768px) 55vw, 80vw" reveal={false} className="aspect-[3/2]" />
          </div>
        ))}
      </DragStrip>
      <DetailBand name="zad-detail-jameed" alt="Hands crumbling jameed curd over a glass bowl on a red kilim" />
      <CaseBody paragraphs={[p.body[1]]} paragraphsAr={p.bodyAr && [p.bodyAr[1]]} />
      <div
        className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[0.9fr_1.1fr]"
        style={{ marginBlockStart: "var(--band-l)" }}
      >
        <Img media={m(p, "img-4046")} sizes="(min-width:768px) 42vw, 92vw" />
        <Img media={m(p, "img-4064")} sizes="(min-width:768px) 50vw, 92vw" className="md:mt-28" />
      </div>
      <DetailBand name="zad-detail-board" alt="Macro of the laser-cut network board, etched labels wired with twine" />
      <div className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[1.4fr_1fr]">
        <Img media={m(p, "img-4073")} sizes="(min-width:768px) 55vw, 92vw" />
        <div className="self-end">
          <CaseBody paragraphs={[p.body[2]]} paragraphsAr={p.bodyAr && [p.bodyAr[2]]} pad={false} />
        </div>
      </div>
      <div className="px-[var(--page-pad)]" style={{ marginBlockStart: "var(--band-xl)" }}>
        <div className="md:ms-[8%] md:w-[84%]">
          <Img media={m(p, "pxl-20220319-165751363")} sizes="(min-width:768px) 78vw, 92vw" />
          {/* This one is a caption, not a transcription, and that is the whole
              distinction with the wall type above. The display pair earlier on
              this page is the artwork itself — both scripts were on the physical
              wall and both stay on the page. Here the site is describing a
              photograph in its own voice, quoting the wall's question in the
              language of the build, so it translates like any other caption.

              The Arabic is Modern Standard rather than the Jordanian register
              of «شو بحكي عنّا أكلنا؟» on purpose: that line is a transcription
              we have, this wall's Arabic wording is not recorded anywhere in
              Diana's material, and writing a colloquial one here would be
              inventing a transcription of an object nobody can check. */}
          <p className="meta mt-3 opacity-55">
            <T
              en="opening night — what is your recipe for change?"
              ar="ليلة الافتتاح — ما وصفتك للتغيير؟"
            />
          </p>
        </div>
      </div>
    </>
  );
}

function AllThatPulse({ p }: { p: Project }) {
  const backlit = m(p, "all-that-pulse/1");
  const backlitCap = capOf(backlit);
  return (
    <>
      <CaseBody paragraphs={[p.body[0]]} paragraphsAr={p.bodyAr && [p.bodyAr[0]]} size="l" />
      <div
        className="grid items-start gap-10 px-[var(--page-pad)] md:grid-cols-[0.85fr_1.3fr]"
        style={{ marginBlockStart: "var(--band-l)" }}
      >
        <div className="md:sticky md:top-28">
          <CaseVideo
            loopSrc="/assets/video/pulse-detail.mp4"
            poster="/assets/video/pulse-poster.jpg"
            label="All That Pulse in motion — 5 second loop"
          />
          {/* /art/all-that-pulse is not one of the routes qa-arabic.mjs walks,
              so these two captions were never reported — they are the same
              defect as the ones that were, found by reading the file rather
              than the report. The second clause is lifted verbatim from the
              project's own Arabic body («الصوت والحركة جزء من العمل نفسه») so
              the caption and the paragraph it sits beside say it identically. */}
          <p className="meta mt-3 opacity-55">
            <T
              en="the piece breathes — sound and motion are the work itself"
              ar="العمل يتنفّس — الصوت والحركة جزء من العمل نفسه"
            />
          </p>
        </div>
        <div style={{ maxWidth: `${backlitCap}px` }}>
          <Img media={backlit} sizes={`(min-width:768px) ${backlitCap}px, 92vw`} />
        </div>
      </div>
      <div style={{ marginBlock: "var(--band-xl) var(--band-l)" }}>
        <CaseBody paragraphs={[p.body[1]]} paragraphsAr={p.bodyAr && [p.bodyAr[1]]} />
      </div>
      {/* The visitor with his face against the sculpture is the argument of the
          whole piece, so it is the one plate that gets a column of its own,
          off-centre, with the caption on its own start edge. */}
      <div className="px-[var(--page-pad)]">
        <div className="md:ms-[24%] md:w-[52%]">
          <Img media={m(p, "153521847-portrait")} sizes="(min-width:768px) 52vw, 92vw" />
          {/* The work's own first line, which the case header already prints in
              full as the tagline. Both halves of the pair therefore come
              straight out of projects.ts («اقترب واسمع نبضي») rather than being
              translated a second time here — the piece says one thing and the
              site must not say it two ways. */}
          <p className="meta mt-3 opacity-55">
            <T en="come closer and hear my pulse" ar="اقترب واسمع نبضي" />
          </p>
        </div>
      </div>
      <div
        className="grid gap-6 px-[var(--page-pad)] md:grid-cols-[1.1fr_0.9fr]"
        style={{ marginBlockStart: "var(--band-xl)" }}
      >
        <div className="self-end">
          <CaseBody paragraphs={[p.body[2]]} paragraphsAr={p.bodyAr && [p.bodyAr[2]]} pad={false} />
        </div>
        <Img media={m(p, "all-that-pulse/3")} sizes="(min-width:768px) 40vw, 92vw" />
      </div>
    </>
  );
}

/* --------------------------------------------------------- logofolio ---- */

/**
 * Twenty-two marks are a specimen sheet, and a specimen sheet compares — but a
 * four-across grid with a hairline over every cell is a catalogue of cards, and
 * that is the shape the client threw out. Nothing about comparing marks
 * requires columns: what it requires is that they stand on a common line at
 * their true sizes, which is how they would be pinned to a wall.
 *
 * So the sheet flows instead of gridding. Each mark takes exactly the width its
 * own file can carry (the marks are 70–370px exports; small is the only size
 * they are sharp at), the optical band steps through three heights so a run of
 * marks never resolves into a row, and the rows break wherever the marks
 * happen to fill the measure. No cell, no rule, no equal columns.
 */
const MARK_BAND = [
  "clamp(3rem, 6vw, 4.25rem)",
  "clamp(4.25rem, 8.5vw, 6.25rem)",
  "clamp(3.5rem, 7vw, 5rem)",
];

function Logofolio({ p }: { p: Project }) {
  const marks = [p.cover, ...p.media];
  return (
    <div className="px-[var(--page-pad)]">
      <div className="grid gap-x-[6vw] gap-y-10 md:grid-cols-12">
        <div className="md:col-span-5">
          <CaseBody paragraphs={p.body.slice(0, 1)} paragraphsAr={p.bodyAr?.slice(0, 1)} size="l" measure="tight" pad={false} />
        </div>
        <div className="md:col-start-8 md:col-span-5 md:mt-[var(--band-l)]">
          <CaseBody paragraphs={p.body.slice(1)} paragraphsAr={p.bodyAr?.slice(1)} pad={false} />
        </div>
      </div>
      <ul
        className="flex flex-wrap items-end gap-x-[5vw] gap-y-[var(--band-m)]"
        style={{ marginBlockStart: "var(--band-xl)" }}
      >
        {marks.map((mark, i) => {
          const entry = asset(mark.key);
          /* These are 70–370px exports, so the optical band alone was letting
             the wide marks print at two and three times the width their files
             can carry. The band is the ceiling on height; this is the ceiling
             on width, and between them a mark ends up at the size it is
             actually sharp at. Because nothing else sets the width of a cell,
             those two numbers are also what decide how many marks land on a
             line — a wide lockup takes the room of two seals. */
          const cap = capOf(mark);
          return (
            <li
              key={mark.key}
              className="flex items-end"
              style={{ height: MARK_BAND[i % MARK_BAND.length] }}
              data-reveal="fade"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={srcOf(mark.key, 640)}
                srcSet={srcSetOf(mark.key)}
                sizes={`${cap}px`}
                alt={mark.alt}
                width={entry.width}
                height={entry.height}
                loading="lazy"
                decoding="async"
                className="max-h-full w-auto object-contain"
                style={{ maxWidth: `min(100%, ${cap}px)` }}
                data-asset-width={entry.width}
                data-asset-key={mark.key}
              />
            </li>
          );
        })}
      </ul>
    </div>
  );
}

/* ---------------------------------------------------- compact default --- */

/**
 * The fallback rhythm — which is to say, the page most of the design cases
 * actually are, and the one the client was describing. It was a centred cover,
 * a column of prose beneath it, and then every remaining picture at the same
 * width in a two-up grid with an `i % 2 === 1` stagger to break the tie.
 * Nothing in that came from the work; all of it came from the container.
 *
 * There is no fixed layout here now. Each picture is measured — its own
 * proportion, out of the asset manifest, and the largest size its file can be
 * printed at before it goes soft (lib/display-caps) — and those two numbers
 * choose the plate. A 2.4:1 dieline takes a wide band, an A4 spread an
 * editorial frame, a portrait profile page a narrow off-centre column. Two
 * projects with different material therefore compose differently without
 * either page having been hand-set, and Rowaq's three near-square marks
 * interlock in a way Yamam's five landscape spreads never can.
 *
 * Two things have gone from it. The cover no longer opens this rhythm — it is
 * the case's opening scene up in the header now, so printing it again three
 * hundred pixels lower would be the same picture twice; what survives of that
 * arrangement is the *indent* of the opening paragraph, which is still taken
 * from the cover's shape so the reading falls out of the scene above it. And
 * the narrow plates no longer carry a catalogue number under a hairline: an
 * "01" set in a rule-topped caption is the plate-numbering device this round
 * was asked to remove, and it was labelling pictures that are in no sequence
 * anyone needs to follow.
 *
 * The one device the material will not support is a full-bleed picture: these
 * are 600–1900px originals, and a 1440px bleed prints every one of them soft.
 * So what bleeds here is the single hairline that cuts the page open where the
 * pictures stop and the reading starts — one deliberate rule per page, not a
 * sheet ruled into strips. That is the honest answer to low-resolution source
 * material: a catalogue composed around its voids, rather than a billboard
 * printed from a thumbnail.
 */

type Plate = "band" | "spread" | "sheet" | "artefact" | "column";

/** Proportion decides what a picture wants to be, before anyone places it. */
function plateOf(key: string): Plate {
  const entry = asset(key);
  const ratio = entry.width / entry.height;
  if (ratio >= 1.9) return "band";
  if (ratio >= 1.38) return "spread";
  if (ratio >= 1.12) return "sheet";
  if (ratio >= 0.92) return "artefact";
  return "column";
}

/**
 * Placement in the page measure: an offset and a width, as percentages.
 *
 * Three per kind, taken in turn *per kind* rather than per index — so a
 * project whose pictures are all A4 spreads still walks across the page
 * instead of marching down one edge, and a project that mixes proportions
 * walks differently again.
 *
 * The second placement of every kind hangs from the end margin (`ms-auto`)
 * rather than from a measured offset, because a plate is often narrower than
 * its slot once the sharpness cap has had its say: anchored to the edge it
 * still reaches the page, where a fixed offset would leave it stranded with
 * air on both sides. `from`/`to` restate the numbers in the class string
 * because Tailwind only ever sees literal classes, while the sequencer needs
 * them as numbers to know whether two neighbours can interlock or would
 * collide. They describe the *uncapped* box, so the test errs towards not
 * interlocking, which is the safe direction to be wrong in.
 */
interface Slot {
  cls: string;
  from: number;
  to: number;
}

const SLOTS: Record<Plate, Slot[]> = {
  band: [
    { cls: "md:ms-0 md:w-full", from: 0, to: 100 },
    { cls: "md:ms-auto md:w-[90%]", from: 10, to: 100 },
    { cls: "md:ms-0 md:w-[84%]", from: 0, to: 84 },
  ],
  spread: [
    { cls: "md:ms-0 md:w-[68%]", from: 0, to: 68 },
    { cls: "md:ms-auto md:w-[68%]", from: 32, to: 100 },
    { cls: "md:ms-[16%] md:w-[60%]", from: 16, to: 76 },
  ],
  sheet: [
    { cls: "md:ms-[10%] md:w-[52%]", from: 10, to: 62 },
    { cls: "md:ms-auto md:w-[54%]", from: 46, to: 100 },
    { cls: "md:ms-0 md:w-[46%]", from: 0, to: 46 },
  ],
  artefact: [
    { cls: "md:ms-[6%] md:w-[30%]", from: 6, to: 36 },
    { cls: "md:ms-auto md:w-[34%]", from: 66, to: 100 },
    { cls: "md:ms-[30%] md:w-[26%]", from: 30, to: 56 },
  ],
  column: [
    { cls: "md:ms-0 md:w-[34%]", from: 0, to: 34 },
    { cls: "md:ms-auto md:w-[30%]", from: 70, to: 100 },
    { cls: "md:ms-[24%] md:w-[26%]", from: 24, to: 50 },
  ],
};

/**
 * Where the opening paragraph sits, taken from the shape of the cover it is
 * falling out of. The cover itself is the scene at the top of the page, and
 * this is how far into the measure the first sentence steps away from it: a
 * wide cover has just finished spanning the sheet, so the reading starts near
 * the start margin and the eye keeps travelling; a tall one finished in the end
 * margin, so the reading starts further in, under where it was looking. None of
 * them is centred, and no two consecutive design cases indent alike.
 */
const LEDE: Record<Plate, string> = {
  band: "md:col-start-1 md:col-span-6",
  spread: "md:col-start-2 md:col-span-6",
  sheet: "md:col-start-4 md:col-span-6",
  artefact: "md:col-start-3 md:col-span-6",
  column: "md:col-start-5 md:col-span-7",
};

/**
 * How far a plate rises into the void beside the one above it. Zero below
 * roughly 640px — where every plate is full width and any pull-up is a
 * collision, not a composition — and up to sixteen rems on a wide screen.
 */
const LIFT = "clamp(0rem, 20vw - 7rem, 16rem)";

interface Laid {
  media: ProjectMedia;
  kind: Plate;
  slot: Slot;
  /** Rise beside the plate above rather than queue below it. */
  lift: boolean;
}

function sequence(media: ProjectMedia[]): Laid[] {
  const taken: Record<Plate, number> = { band: 0, spread: 0, sheet: 0, artefact: 0, column: 0 };
  const out: Laid[] = [];
  for (let i = 0; i < media.length; i += 1) {
    const item = media[i];
    const kind = plateOf(item.key);
    const slot = SLOTS[kind][taken[kind] % SLOTS[kind].length];
    taken[kind] += 1;
    const prev = out.length > 0 ? out[out.length - 1] : undefined;
    // Interlock only where it composes. A narrow plate that sits clear of the
    // one above it can rise into the space beside it; where the two overlap
    // horizontally the same move is just two pictures on top of each other.
    const lift =
      prev !== undefined &&
      slot.to - slot.from <= 40 &&
      (slot.from >= prev.slot.to || slot.to <= prev.slot.from);
    out.push({ media: item, kind, slot, lift });
  }
  return out;
}

/** A change of subject opens a band; more of the same is a continuation. */
function bandFor(item: Laid, prev: Laid | undefined): string {
  return prev !== undefined && prev.kind === item.kind ? "var(--band-m)" : "var(--band-l)";
}

function Plate({ item, band }: { item: Laid; band: string }) {
  const entry = asset(item.media.key);
  const cap = maxDisplayCss(entry.width, item.media.placement ?? "editorial");

  /* A lifted plate cannot also carry an inline top margin — the two set the
     same property and the inline one would win — so its band is folded into
     the lift instead: the gap it would have had, less the distance it rises. */
  const style: CSSProperties = item.lift
    ? ({ "--lift": `calc(${LIFT} - ${band})`, maxWidth: `${cap}px` } as CSSProperties)
    : { marginBlockStart: band, maxWidth: `${cap}px` };

  return (
    <div className={item.lift ? `${item.slot.cls} lift` : item.slot.cls} style={style}>
      <Img media={item.media} sizes={`(min-width:768px) ${cap}px, 92vw`} />
    </div>
  );
}

function CompactCase({ p }: { p: Project }) {
  const plates = sequence(p.media);
  /* The cover is not printed here — it is the page's opening scene, up in the
     header — but its shape still decides where the reading starts. */
  const coverKind = plateOf(p.cover.key);

  const lede = p.body.slice(0, 1);
  const rest = p.body.slice(1);
  const ledeAr = p.bodyAr?.slice(0, 1);
  const restAr = p.bodyAr?.slice(1);
  /* A long sequence holds the reader before it hands over to the text; a short
     one needs the text early or the case is a slideshow with a caption. */
  const breakAt = plates.length >= 4 ? 2 : Math.min(1, plates.length);
  const head = plates.slice(0, breakAt);
  /* Whatever follows the reading passage starts a new movement, so it cannot
     also rise into the space beside it — there is no plate up there to
     interlock with, only paragraphs it would land on. */
  const tail = plates
    .slice(breakAt)
    .map((item, i) => (i === 0 && rest.length > 0 ? { ...item, lift: false } : item));
  /* The interlude changes hands: it is set opposite whichever edge the plate
     above it was hung from. */
  const lastHead = head.length > 0 ? head[head.length - 1] : undefined;
  const interludeCls =
    lastHead === undefined || lastHead.slot.from >= 30 ? "md:ms-0 md:w-[52%]" : "md:ms-auto md:w-[56%]";

  return (
    <div className="px-[var(--page-pad)]">
      {lede.length > 0 ? (
        <div className="grid gap-x-[5vw] md:grid-cols-12">
          <div className={LEDE[coverKind]}>
            <CaseBody paragraphs={lede} paragraphsAr={ledeAr} size="l" measure="tight" pad={false} />
          </div>
        </div>
      ) : null}

      {head.map((item, i) => (
        <Plate key={item.media.key} item={item} band={bandFor(item, i > 0 ? head[i - 1] : undefined)} />
      ))}

      {rest.length > 0 ? (
        <div style={{ marginBlockStart: head.length > 0 ? "var(--band-xl)" : "var(--band-l)" }}>
          {/* The hairline is the thing that bleeds. It runs off both edges of
              the sheet, which cuts the page open at the point where the
              pictures stop and the reading starts — so it is drawn only when
              there are pictures for it to stop. On the four cases whose only
              image is the cover (Al Handal, Icekadenya, Mobile App Interface,
              Palestinian Diaspora Series) there is nothing above it but the
              lede, and a rule between two paragraphs is a rule for its own
              sake: the exact ornament this round was asked to remove. */}
          {head.length > 0 ? <div className="rule-t bleed-x" /> : null}
          <div
            className={interludeCls}
            style={head.length > 0 ? { marginBlockStart: "var(--band-m)" } : undefined}
          >
            <CaseBody paragraphs={rest} paragraphsAr={restAr} pad={false} />
          </div>
        </div>
      ) : null}

      {tail.map((item, i) => (
        <Plate
          key={item.media.key}
          item={item}
          /* First plate after the interlude restarts the sequence, so it takes
             a full break whatever kind it happens to be. */
          band={i === 0 && rest.length > 0 ? "var(--band-l)" : bandFor(item, i > 0 ? tail[i - 1] : lastHead)}
        />
      ))}
    </div>
  );
}

export function CaseRhythm({ project }: { project: Project }) {
  switch (project.slug) {
    case "metafour":
      return <MetaFour p={project} />;
    case "it-grows-within":
      return <ItGrowsWithin p={project} />;
    case "zad":
      return <Zad p={project} />;
    case "all-that-pulse":
      return <AllThatPulse p={project} />;
    case "logofolio":
      return <Logofolio p={project} />;
    default:
      return <CompactCase p={project} />;
  }
}
