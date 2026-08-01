import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { splitChars, splitLines, splitUnits, type SplitResult } from "./split-text";
import { DUR, GSAP_EASE, STAGGER, prefersReducedMotion } from "./tokens";

/**
 * Reveal vocabulary (docs/REFERENCE_WEIGHT_MATRIX.md):
 * - [data-reveal="chars"]  → center-out masked letter rise (section titles)
 * - [data-reveal="lines"]  → masked line rise (paragraphs)
 * - [data-reveal="media"]  → double-mask image reveal (container clip + inner scale)
 * - [data-reveal="fade"]   → container fade+rise (meta rows, small ui)
 * - [data-parallax]        → ±% yPercent scrub inside overflow-hidden wrappers
 * Reduced motion: single opacity crossfade, no splits, no parallax.
 * All triggers play once (SD register: reveals don't un-build; scrub fx do).
 */

interface RevealState {
  splits: SplitResult[];
  triggers: ScrollTrigger[];
  built: boolean;
}

declare global {
  var __dianaReveals: RevealState | undefined;
}

const state: RevealState = (globalThis.__dianaReveals ??= {
  splits: [],
  triggers: [],
  built: false,
});

function track(anim: gsap.core.Tween | gsap.core.Timeline): void {
  const st = anim.scrollTrigger;
  if (st) state.triggers.push(st);
}

export function buildReveals(root: ParentNode = document): void {
  const reduced = prefersReducedMotion();

  for (const el of root.querySelectorAll<HTMLElement>("[data-reveal]")) {
    if (el.dataset.revealBuilt) continue;
    el.dataset.revealBuilt = "1";
    const kind = el.dataset.reveal;

    if (reduced) {
      track(
        gsap.fromTo(
          el,
          { opacity: 0 },
          {
            opacity: 1,
            duration: 0.3,
            scrollTrigger: { trigger: el, start: "top 92%", once: true },
          },
        ),
      );
      continue;
    }

    if (kind === "chars" || kind === "lines") {
      // One split per language branch. Both branches are in the DOM; only the
      // active one has layout, so the inactive split is inert and reverts
      // cleanly with the rest.
      const units = splitUnits(el);
      const splits = units.map((u) => (kind === "chars" ? splitChars(u) : splitLines(u)));
      state.splits.push(...splits);
      const targets = splits.flatMap((s) => s.targets);
      track(
        gsap.fromTo(
          targets,
          { yPercent: 115 },
          {
            yPercent: 0,
            duration: DUR.m,
            ease: GSAP_EASE.out,
            stagger:
              kind === "chars"
                ? { each: 0.02, from: "center" }
                : { each: STAGGER, from: "start" },
            scrollTrigger: { trigger: el, start: "top 88%", once: true },
          },
        ),
      );
    } else if (kind === "media") {
      // Olha double-mask: container clip-path un-masks while inner settles.
      // The container MUST clip its scaled inner or pre-reveal media widens
      // the document (mobile overflow bug caught by e2e).
      el.style.overflow = "hidden";
      const inner = el.querySelector<HTMLElement>("img, video, canvas, [data-reveal-inner]");
      const tl = gsap.timeline({
        scrollTrigger: { trigger: el, start: "top 85%", once: true },
      });
      tl.fromTo(
        el,
        { clipPath: "inset(12% 6% 12% 6%)" },
        { clipPath: "inset(0% 0% 0% 0%)", duration: DUR.l, ease: GSAP_EASE.inOut },
        0,
      );
      if (inner) {
        tl.fromTo(
          inner,
          { scale: 1.18 },
          { scale: 1, duration: DUR.l + 0.3, ease: GSAP_EASE.out },
          0.1,
        );
      }
      track(tl);
    } else {
      track(
        gsap.fromTo(
          el,
          { opacity: 0, y: 28 },
          {
            opacity: 1,
            y: 0,
            duration: DUR.m,
            ease: GSAP_EASE.soft,
            scrollTrigger: { trigger: el, start: "top 90%", once: true },
          },
        ),
      );
    }
  }

  if (!reduced) {
    for (const el of root.querySelectorAll<HTMLElement>("[data-parallax]")) {
      if (el.dataset.parallaxBuilt) continue;
      el.dataset.parallaxBuilt = "1";
      const amount = Number(el.dataset.parallax) || 12;
      track(
        gsap.fromTo(
          el,
          { yPercent: -amount },
          {
            yPercent: amount,
            ease: "none",
            scrollTrigger: {
              trigger: el.parentElement ?? el,
              start: "top bottom",
              end: "bottom top",
              scrub: true,
            },
          },
        ),
      );
    }

    // Scrub-highlight statement text (chars fade 0.15 → 1).
    for (const el of root.querySelectorAll<HTMLElement>("[data-highlight]")) {
      if (el.dataset.highlightBuilt) continue;
      el.dataset.highlightBuilt = "1";
      const splits = splitUnits(el).map((u) => splitChars(u));
      state.splits.push(...splits);
      const targets = splits.flatMap((s) => s.targets);
      gsap.set(targets, { opacity: 0.15 });
      track(
        gsap.to(targets, {
          opacity: 1,
          stagger: 0.06,
          ease: "none",
          scrollTrigger: {
            trigger: el,
            start: "top 78%",
            end: "bottom 45%",
            scrub: true,
          },
        }),
      );
    }
  }

  state.built = true;
}

/** Full teardown before route change (kill triggers first, then revert splits). */
export function teardownReveals(): void {
  for (const st of state.triggers) st.kill();
  state.triggers = [];
  for (const split of state.splits) split.revert();
  state.splits = [];
  // Allow rebuild on elements that survive (none do across routes, but safe).
  for (const el of document.querySelectorAll<HTMLElement>("[data-reveal-built]")) {
    delete el.dataset.revealBuilt;
  }
  state.built = false;
}
