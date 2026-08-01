import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";

import { appStore, patchState } from "@/lib/store";
import { lockScroll, unlockScroll } from "./lenis";
import { createStitchWipe, type StitchWipe } from "./stitch";
import { DUR, prefersReducedMotion } from "./tokens";

/**
 * Route transitions (DESIGN_REVISIONS §7): App Router swaps content the moment
 * the URL changes, so the wipe must COVER FIRST. TransitionLink calls
 * `coverThenNavigate(push)`: stitch wipe in → navigate → new page mounts →
 * PageMount calls `revealAfterMount()` → wipe out. popstate (back/forward)
 * can't be intercepted: the overlay instantly covers, then reveals.
 * Reduced motion: quick opacity fade instead of the stitch pop.
 */

interface TransitionState {
  wipe: StitchWipe | null;
  container: HTMLDivElement | null;
  covered: boolean;
  animating: boolean;
}

declare global {
  var __dianaTransitions: TransitionState | undefined;
}

const state: TransitionState = (globalThis.__dianaTransitions ??= {
  wipe: null,
  container: null,
  covered: false,
  animating: false,
});

function ensureWipe(): StitchWipe {
  if (state.wipe) return state.wipe;
  const container = document.createElement("div");
  container.style.cssText = "position:fixed;inset:0;z-index:90;pointer-events:none;";
  document.body.appendChild(container);
  state.container = container;
  state.wipe = createStitchWipe(container, { cellPx: 40 });
  return state.wipe;
}

/** Cover the viewport, then run `navigate` (router.push). */
export function coverThenNavigate(navigate: () => void): void {
  if (state.animating || state.covered) return;
  state.animating = true;
  patchState(appStore, { transitioning: true });
  lockScroll();
  const wipe = ensureWipe();
  if (state.container) state.container.style.pointerEvents = "auto";

  const reduced = prefersReducedMotion();
  const proxy = { p: 0 };
  gsap.to(proxy, {
    p: 1,
    duration: reduced ? 0.2 : DUR.m,
    ease: "power2.in",
    onUpdate: () => wipe.draw(proxy.p),
    onComplete: () => {
      state.covered = true;
      state.animating = false;
      navigate();
    },
  });
}

/** Instant cover (popstate — content already swapped). */
export function instantCover(): void {
  const wipe = ensureWipe();
  wipe.draw(1);
  state.covered = true;
  patchState(appStore, { transitioning: true });
}

/** Called by the new page after mount + first build. */
export function revealAfterMount(): void {
  if (!state.covered || !state.wipe) {
    patchState(appStore, { transitioning: false });
    return;
  }
  const wipe = state.wipe;
  const reduced = prefersReducedMotion();
  const proxy = { p: 1 };
  // Forward nav lands at top; ScrollTrigger re-measures the new page first.
  window.scrollTo(0, 0);
  ScrollTrigger.refresh();
  gsap.to(proxy, {
    p: 0,
    duration: reduced ? 0.2 : DUR.m,
    ease: "power2.out",
    delay: 0.08,
    onUpdate: () => wipe.draw(proxy.p),
    onComplete: () => {
      state.covered = false;
      if (state.container) state.container.style.pointerEvents = "none";
      unlockScroll();
      patchState(appStore, { transitioning: false });
      // Deterministic keyboard/SR start point on the new page (QA a11y).
      const main = document.getElementById("main");
      if (main) {
        main.setAttribute("tabindex", "-1");
        main.focus({ preventScroll: true });
      }
    },
  });
}

export function isCovered(): boolean {
  return state.covered;
}

export function destroyTransitions(): void {
  state.wipe?.destroy();
  state.container?.remove();
  state.wipe = null;
  state.container = null;
  state.covered = false;
  state.animating = false;
}
