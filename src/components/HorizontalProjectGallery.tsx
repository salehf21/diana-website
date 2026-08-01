"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useSyncExternalStore } from "react";

import { TransitionLink } from "@/components/TransitionLink";
import { srcOf, srcSetOf } from "@/data/assets";
import { CATEGORIES, hrefOf, type Project } from "@/data/projects";
import { T, U } from "@/i18n/T";
import { disciplineAr } from "@/i18n/terms";

/**
 * The project rail.
 *
 * One scene, pinned at the viewport, in which the whole body of work crosses
 * the screen on a diagonal: cards arrive from the bottom-right, travel left,
 * and rise as they go, so the last of them is resting high and left when the
 * section releases. Vertical scroll drives all of it, scrubbed — there is no
 * wheel hijacking, no snapping and no separate horizontal scroller, so a
 * trackpad, a mouse wheel, a keyboard and a screen reader all behave the way
 * they do everywhere else on the page.
 *
 * WHY EVERY CARD IS THE SAME SIZE
 * The previous version sized each plate by "tier" and by the artwork's own
 * proportions. It was defensible and it was wrong: a portfolio that renders one
 * project twice the size of another has editorialised the work before the
 * visitor has seen it, and a rail of different-sized objects reads as a
 * dashboard rather than as a sequence. One frame, one ratio, one gap — the
 * variation belongs to the pictures inside the frames.
 *
 * THE GEOMETRY IS MEASURED, NEVER HARD-CODED
 * Start and end positions are computed from the live card and viewport at every
 * ScrollTrigger refresh (fonts, images, resize, orientation, route return), so
 * the first card is always just off the right edge when the scene begins and
 * the last one is always fully inside the right margin when it ends.
 *
 * Below `lg`: an ordinary horizontal scroller with snap points. No pin, no
 * trap. Reduced motion: a plain vertical stack. Every project is reachable in
 * all three modes, at the same href.
 */

type Mode = "pinned" | "swipe" | "stack";

const QUERY_WIDE = "(min-width: 1024px)";
const QUERY_CALM = "(prefers-reduced-motion: reduce)";

/**
 * How far each successive card sits below the one before it, as a fraction of
 * card height. This is what makes the rail a diagonal rather than a shelf: at
 * any moment the card on the left is high and the card on the right is low, so
 * the eye reads a trajectory even in a still frame.
 */
const STAIR = 0.2;

/** Where the last card comes to rest, as a fraction of viewport height. */
const REST_TOP = 0.08;

/** Where the first card starts, as a fraction of viewport height. */
const ENTER_TOP = 0.52;

/**
 * Scroll distance as a multiple of the rail's horizontal travel. Below 1 the
 * cards outrun the scroll and the scene feels twitchy; well above it the page
 * feels stuck. The reference sits at roughly 1:1 and so does this.
 */
const SCROLL_RATIO = 0.92;

function subscribeMode(onChange: () => void): () => void {
  const wide = window.matchMedia(QUERY_WIDE);
  const calm = window.matchMedia(QUERY_CALM);
  wide.addEventListener("change", onChange);
  calm.addEventListener("change", onChange);
  return () => {
    wide.removeEventListener("change", onChange);
    calm.removeEventListener("change", onChange);
  };
}

function readMode(): Mode {
  if (window.matchMedia(QUERY_CALM).matches) return "stack";
  return window.matchMedia(QUERY_WIDE).matches ? "pinned" : "swipe";
}

/** SSR renders the swipe layout: it needs no JS and never traps scroll. */
function useMode(): Mode {
  return useSyncExternalStore(subscribeMode, readMode, () => "swipe" as Mode);
}

export function HorizontalProjectGallery({
  projects,
  label,
  scene = "dark",
  heading: headingOverride,
}: {
  projects: Project[];
  label: string;
  scene?: "dark" | "light";
  /**
   * The word the rail travels across, when the category is not the truth.
   *
   * A bilingual pair, never a bare string, so the word comes out in the page's
   * language like every other one — and in practice the pair is lifted straight
   * off a record in src/data/projects.ts rather than written here.
   */
  heading?: { en: string; ar: string };
}) {
  const mode = useMode();
  const sectionRef = useRef<HTMLElement>(null);
  const trackRef = useRef<HTMLDivElement>(null);
  const titleRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (mode !== "pinned") return;
    const section = sectionRef.current;
    const track = trackRef.current;
    const heading = titleRef.current;
    if (!section || !track || !heading) return;

    gsap.registerPlugin(ScrollTrigger);
    const count = projects.length;

    const ctx = gsap.context(() => {
      /**
       * Everything the scene needs, read from the DOM. Called by every
       * function-valued tween property, so a refresh re-measures rather than
       * re-running the effect.
       */
      const geom = () => {
        const vw = section.clientWidth;
        const vh = section.clientHeight;
        const first = track.querySelector<HTMLElement>("[data-card]");
        const cardW = first?.offsetWidth ?? vw * 0.3;
        const cardH = first?.offsetHeight ?? cardW * 1.25;
        const gap = parseFloat(getComputedStyle(track).columnGap || "0") || 0;
        const pad = parseFloat(getComputedStyle(section).paddingLeft || "0") || 0;
        const step = cardW + gap;
        const stair = cardH * STAIR;

        // The first card begins just past the right edge — at progress 0 the
        // screen holds nothing but the category name.
        const x0 = vw + gap;
        // The last card ends fully inside the right margin, which is what
        // "the final project is fully presented" means before the pin releases.
        const x1 = vw - pad - cardW - (count - 1) * step;
        const y0 = vh * ENTER_TOP;
        const y1 = vh * REST_TOP - (count - 1) * stair;
        return { x0, x1, y0, y1, travel: Math.max(1, x0 - x1) };
      };

      const tl = gsap.timeline({
        scrollTrigger: {
          trigger: section,
          start: "top top",
          end: () => `+=${Math.round(geom().travel * SCROLL_RATIO)}`,
          pin: true,
          anticipatePin: 1,
          // A little smoothing so a coarse wheel does not step the rail, but
          // not so much that reversing feels detached from the hand.
          scrub: 0.7,
          invalidateOnRefresh: true,
        },
      });

      tl.fromTo(
        track,
        { x: () => geom().x0, y: () => geom().y0 },
        { x: () => geom().x1, y: () => geom().y1, ease: "none", duration: 1 },
        0,
      );

      // The name is the whole first frame, then the work arrives and takes it.
      // It grows and dims rather than leaving, so it stays the ground the rail
      // travels across instead of being a slide that ended.
      tl.fromTo(
        heading,
        { scale: 1, opacity: 1 },
        { scale: 1.42, opacity: 0.1, ease: "none", duration: 0.42 },
        0,
      );
    }, section);

    // Measure only once the cards have their final size.
    const images = Array.from(track.querySelectorAll("img"));
    const settled = Promise.all(
      images.map((img) => (img.complete ? Promise.resolve() : img.decode().catch(() => undefined))),
    );
    let live = true;
    void Promise.all([settled, document.fonts.ready]).then(() => {
      if (live) ScrollTrigger.refresh();
    });

    const ro = new ResizeObserver(() => ScrollTrigger.refresh());
    ro.observe(track);
    const onOrient = (): void => ScrollTrigger.refresh();
    window.addEventListener("orientationchange", onOrient);

    return () => {
      live = false;
      window.removeEventListener("orientationchange", onOrient);
      ro.disconnect();
      ctx.revert();
    };
  }, [mode, projects]);

  const bg = scene === "dark" ? "dark" : "light";

  /*
   * The word behind the rail is the category the work belongs to, derived here
   * rather than passed in, so that the ordinary caller cannot hand this scene a
   * name the projects have nothing to do with and so that it comes out in
   * whichever language the page is in without the caller thinking about it.
   *
   * The one caller that must override it is a page that is *not* a category.
   * /packaging is a collection, and every project in it is filed under
   * `category: "design"` — so the derived word put a screen-high "Design" over
   * a page headed "Packaging", and at swipe and stack widths that word is a
   * real <h2>, sitting directly under the <h1> and contradicting it. The
   * section's own `label` already said "Packaging — selected work", so the
   * derivation was also disagreeing with the accessible name of the element it
   * sits in. The override exists for exactly that: the group the rail is
   * showing, when the group is narrower than its category. It is a bilingual
   * pair from the data, not a free string, which is what the closed door was
   * really protecting.
   */
  const category = CATEGORIES[projects[0]?.category ?? "design"];
  const heading = headingOverride ? (
    <T en={headingOverride.en} ar={headingOverride.ar} />
  ) : (
    <T en={category.title} ar={category.titleAr} />
  );

  if (mode === "stack") {
    return (
      <section data-bg={bg} aria-label={label} className="px-[var(--page-pad)] py-[var(--band-l)]">
        <h2 className="display mb-[var(--band-m)]" style={{ fontSize: "var(--display-l)" }}>
          {heading}
        </h2>
        <ul className="grid gap-[var(--band-m)] sm:grid-cols-2">
          {projects.map((p) => (
            <li key={p.slug}>
              <Card project={p} />
            </li>
          ))}
        </ul>
      </section>
    );
  }

  if (mode === "swipe") {
    return (
      <section data-bg={bg} aria-label={label} className="py-[var(--band-l)]">
        <h2
          className="display px-[var(--page-pad)] pb-[var(--band-m)]"
          style={{ fontSize: "var(--display-m)" }}
        >
          {heading}
        </h2>
        {/* `contain: paint` is load-bearing: without it this scroller's
            overflow reaches the root scrolling box, because body's
            `overflow-x: clip` propagates to the viewport and stops clipping
            body itself. */}
        <div
          className="flex snap-x snap-mandatory items-start gap-[6vw] overflow-x-auto px-[var(--page-pad)] pb-4 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden"
          style={{ overscrollBehaviorX: "contain", contain: "paint" }}
        >
          {projects.map((p) => (
            <div key={p.slug} className="snap-start shrink-0" style={{ width: "78vw" }}>
              <Card project={p} />
            </div>
          ))}
        </div>
      </section>
    );
  }

  return (
    <section
      ref={sectionRef}
      data-bg={bg}
      aria-label={label}
      className="relative h-svh overflow-hidden px-[var(--page-pad)]"
    >
      {/* The category name, behind everything, centred on the frame. It is
          `aria-hidden` because the section already carries the same name as its
          accessible label and a screen reader should not hear it twice. */}
      <div
        ref={titleRef}
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 z-0 flex items-center justify-center"
      >
        <span
          className="display block text-center whitespace-nowrap"
          style={{ fontSize: "var(--display-xl)" }}
        >
          {heading}
        </span>
      </div>

      {/* The rail. Positioned from the top-left and moved entirely by
          transform, so nothing in the scene ever triggers layout. */}
      <div
        ref={trackRef}
        data-rail
        className="absolute top-0 left-0 z-10 flex items-start gap-[clamp(1.5rem,3.5vw,3.5rem)] will-change-transform"
      >
        {projects.map((p, i) => (
          <div
            key={p.slug}
            data-card
            className="shrink-0"
            style={{
              width: "clamp(16rem, 31vw, 29rem)",
              // The stair. In a flex row with items-start this puts each card
              // lower than the last, which is what makes a still frame of the
              // rail read as a diagonal rather than as a shelf.
              marginTop: `calc(clamp(16rem, 31vw, 29rem) * 1.25 * ${STAIR} * ${i})`,
            }}
          >
            <Card project={p} />
          </div>
        ))}
      </div>
    </section>
  );
}

/**
 * One card. The whole thing is the link, so there is no small target and
 * nothing is painted on top of it.
 *
 * The frame is 4:5 for every project at every breakpoint and the picture is
 * cropped into it — `focus` on the media lets a project keep the part of the
 * image that matters. There is no border, no radius, no shadow and no hover
 * glow: the picture is the object, and a frame drawn around a picture is the
 * component-library reflex this replaces.
 */
function Card({ project }: { project: Project }) {
  /* The discipline goes through the vocabulary, not straight onto the card:
     `type` is a controlled label ("Packaging", "Brand Identity") that terms.ts
     already renders in Arabic, and printing it raw left two English words on
     every card in the Arabic rail. */
  const meta = [project.type, project.year].filter(Boolean).join(" · ");
  const metaAr = [disciplineAr(project.type), project.year].filter(Boolean).join(" · ");

  return (
    <TransitionLink
      href={hrefOf(project)}
      data-cursor="view"
      // `relative` is load-bearing, not decoration. The visually-hidden name
      // below is absolutely positioned, and without a positioned card to
      // resolve against it takes its containing block from somewhere far up the
      // tree — outside the swipe scroller — where its width lands in the root
      // scrolling box and shows up as 57px of horizontal overflow at 390px.
      className="group relative block focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
    >
      <figure className="relative overflow-hidden" style={{ aspectRatio: "4 / 5" }}>
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={srcOf(project.cover.key)}
          srcSet={srcSetOf(project.cover.key)}
          sizes="(min-width: 1024px) 31vw, 78vw"
          alt={project.cover.alt}
          loading="lazy"
          decoding="async"
          className="h-full w-full object-cover"
          style={{ objectPosition: project.cover.focus ?? "50% 50%" }}
          data-asset-key={project.cover.key}
        />

        {/*
          A caption bed across the bottom third, and only the bottom third.
          The reference can set white type straight onto its photographs because
          every one of them is a dim interior; this portfolio has rust prints
          next to packshots photographed on white, and bone type on a white
          packshot is invisible. A text shadow alone did not carry it.
          Deliberately short and bottom-anchored so it reads as the bed a
          catalogue caption sits on rather than as a filter over the work —
          the picture above it is untouched.
        */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-[38%]"
          style={{
            background:
              "linear-gradient(to top, rgb(26 22 20 / 0.78) 0%, rgb(26 22 20 / 0.42) 44%, rgb(26 22 20 / 0) 100%)",
          }}
        />

        {/* Caption and control sit inside the frame, on the picture, the way a
            plate is captioned in a catalogue. */}
        <div className="pointer-events-none absolute inset-0 flex items-end justify-between gap-4 p-[clamp(0.9rem,1.6vw,1.4rem)]">
          <div style={{ color: "var(--bone)", textShadow: "0 1px 14px rgb(26 22 20 / 0.62)" }}>
            <h3 className="display leading-tight" style={{ fontSize: "var(--display-xs)" }}>
              <T en={project.title} ar={project.titleAr ?? project.title} />
            </h3>
            {meta ? (
              <p className="caption mt-1" style={{ opacity: 0.85 }}>
                <T en={meta} ar={metaAr} />
              </p>
            ) : null}
          </div>

          <span
            aria-hidden="true"
            className="flex aspect-square w-[clamp(2rem,2.6vw,2.4rem)] shrink-0 items-center justify-center rounded-full border transition-colors duration-500 group-hover:bg-current"
            style={{ borderColor: "rgb(236 227 211 / 0.8)", color: "var(--bone)" }}
          >
            <svg viewBox="0 0 12 12" className="w-[42%]" fill="none" stroke="currentColor">
              <path d="M6 1v10M1 6h10" strokeWidth="1.1" className="group-hover:stroke-[var(--ink)]" />
            </svg>
          </span>
        </div>
      </figure>

      {/* The accessible name of the link, which the visual caption above does
          not fully carry: a screen reader gets the project, its discipline and
          what activating the link does. */}
      <span className="sr-only">
        {project.title} — {project.type}
        {project.year ? `, ${project.year}` : ""}. <U k="viewCase" />
      </span>
    </TransitionLink>
  );
}
