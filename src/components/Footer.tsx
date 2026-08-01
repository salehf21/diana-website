"use client";

import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import { useEffect, useRef, useState } from "react";

import { CONTACT } from "@/data/cv";
import { T } from "@/i18n/T";
import { flashCursor } from "@/motion/cursor";
import { isDesktopMotion, prefersReducedMotion } from "@/motion/tokens";

import { AmmanClock } from "./AmmanClock";
import { TransitionLink } from "./TransitionLink";

// Diana's real address, transcribed from her CV (never invent).
const EMAIL = CONTACT.email;

/**
 * Closing sequence (SD footer pull-back, our register): content scales 2→1
 * scrubbed across the footer on desktop; email copies with a "copied" pill.
 * «تعال نحكي» approved (docs/CONTENT_GAPS.md).
 */
export function Footer() {
  const ref = useRef<HTMLElement>(null);
  const innerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const el = ref.current;
    const inner = innerRef.current;
    if (!el || !inner) return;
    if (!isDesktopMotion() || prefersReducedMotion()) return;
    // React runs child effects before parent effects, so this fires before
    // Chrome's boot effect registers the plugin. Without this line gsap logs
    // "Invalid property scrollTrigger … Missing plugin?" and the pull-back
    // silently does not scrub.
    gsap.registerPlugin(ScrollTrigger);
    const tween = gsap.fromTo(
      inner,
      { scale: 1.6, transformOrigin: "center 12%" },
      {
        scale: 1,
        ease: "none",
        scrollTrigger: { trigger: el, start: "top bottom", end: "top 18%", scrub: true },
      },
    );
    return () => {
      tween.scrollTrigger?.kill();
      tween.kill();
    };
  }, []);

  const [copied, setCopied] = useState(false);

  const copyEmail = (): void => {
    const done = (): void => {
      flashCursor("copied");
      setCopied(true);
      setTimeout(() => setCopied(false), 1600);
    };
    if (navigator.clipboard) {
      void navigator.clipboard.writeText(EMAIL).then(done, () => window.getSelection()?.selectAllChildren(document.getElementById("footer-email")!));
    }
  };

  return (
    <footer
      ref={ref}
      data-bg="dark"
      className="relative overflow-hidden px-[var(--page-pad)] pt-[var(--band-xl)] pb-[var(--band-s)]"
    >
      {/*
       * The scale tween above owns this element: it keeps its ref and its
       * identity, only what is inside it is composed. Everything below it —
       * the thread and the colophon — deliberately stays outside the tween, so
       * the closing statement pulls back while the imprint under it holds
       * still, which is what makes the pull-back read as a camera move rather
       * than as the whole footer changing size.
       *
       * Asymmetric on purpose: the invitation is set at the start margin and
       * the address answers it from the end of the measure. A centred stack of
       * three items — small line, huge line, small line — is a shape a layout
       * generator produces on its own, and it is the shape this replaces.
       */}
      <div ref={innerRef}>
        {/* The companion line that used to sit above this — the same words in
            the other script — is gone. A reader who has chosen a language
            should not be shown the other one as decoration. */}
        <h2 className="display" style={{ fontSize: "var(--display-xl)" }}>
          <T en="Let’s talk" ar="تعال نحكي" />
        </h2>
        {/* The address at the far end of the line the headline started. It is a
            control, so it is sized two rungs below the headline rather than
            one: at one rung apart the two read as a heading and a subheading
            instead of a statement and its answer. The hairline that used to run
            between them is gone — the distance says it. */}
        <div className="mt-[var(--band-m)] flex justify-end">
          <button
            type="button"
            id="footer-email"
            onClick={copyEmail}
            // Latin only while it is showing the address — an email set inside
            // an RTL line reorders its groups. Scoped to that state on purpose:
            // forcing ltr on «نُسخ ✓» would move the tick to the wrong side of
            // the word in Arabic.
            dir={copied ? undefined : "ltr"}
            className="line-link display cursor-pointer"
            style={{ fontSize: "var(--display-s)" }}
          >
            {copied ? <T en="copied ✓" ar="نُسخ ✓" /> : EMAIL}
          </button>
        </div>
        <span role="status" className="sr-only">
          {copied ? "Email copied to clipboard" : ""}
        </span>
      </div>
      {/* The colophon. The imprint sits at the start, the index of the site in
          the middle, and the end of the line is left empty against the weight
          of the headline above — composed void rather than a third item added
          to balance a row. Separated from the statement by a full band of air
          rather than by the stitched rule that used to run across here. */}
      <div className="mt-[var(--band-xl)] grid gap-y-6 md:grid-cols-12 md:items-baseline">
        <div className="flex flex-col gap-1 md:col-span-4">
          <AmmanClock />
          <span className="meta opacity-45">© Diana Habashneh</span>
        </div>
        <nav
          className="flex flex-wrap gap-x-1 gap-y-1 md:col-span-4 md:col-start-6"
          aria-label="Footer"
        >
          <TransitionLink href="/design" className="bracket-link bracket-flush">
            <T en="design" ar="تصميم" />
          </TransitionLink>
          <TransitionLink href="/art" className="bracket-link">
            <T en="art" ar="فن" />
          </TransitionLink>
          {/* Packaging has a page of its own — /packaging — and until this line
              existed nothing on the site pointed at it: it was reachable only
              by typing the URL. It goes here rather than in the header because
              at 390px the header's four links already close to within 8px of
              the wordmark, and here the row simply wraps. The word is the one
              the data uses for the discipline, in the header's bare-noun
              register: «تغليف», not «التغليف». */}
          <TransitionLink href="/packaging" className="bracket-link">
            <T en="packaging" ar="تغليف" />
          </TransitionLink>
          <TransitionLink href="/about" className="bracket-link">
            <T en="about" ar="عن ديانا" />
          </TransitionLink>
          <TransitionLink href="/contact" className="bracket-link">
            <T en="contact" ar="تواصل" />
          </TransitionLink>
        </nav>
      </div>
    </footer>
  );
}
