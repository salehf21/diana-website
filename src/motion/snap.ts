import { getLenis } from "./lenis";
import { DUR, isDesktopMotion, prefersReducedMotion } from "./tokens";

/**
 * Soft Lenis snap (Son Daven §8): after scroll settles, the [data-snap]
 * section covering >50% of the viewport is eased into place. Chapter feel
 * without CSS snap. Desktop ≥1024 only; reduced motion stands down.
 */

export const SETTLE_MS = 120;
export const COVER_RATIO = 0.5;

/** Pure gate: pick the snap target top, or null. Unit-tested. */
export function pickSnapTarget(
  sections: { top: number; height: number }[],
  scrollY: number,
  viewportH: number,
): number | null {
  for (const s of sections) {
    const visTop = Math.max(s.top, scrollY);
    const visBottom = Math.min(s.top + s.height, scrollY + viewportH);
    const visible = Math.max(0, visBottom - visTop);
    if (visible / viewportH > COVER_RATIO) {
      const delta = Math.abs(s.top - scrollY);
      // Already aligned (within 2px) → no snap; tiny nudges feel broken.
      return delta < 2 ? null : s.top;
    }
  }
  return null;
}

interface SnapState {
  timer: ReturnType<typeof setTimeout> | null;
  bound: boolean;
  snapping: boolean;
  onScroll: (() => void) | null;
}

declare global {
  var __dianaSnap: SnapState | undefined;
}

const state: SnapState = (globalThis.__dianaSnap ??= {
  timer: null,
  bound: false,
  snapping: false,
  onScroll: null,
});

export function initSnap(): void {
  const lenis = getLenis();
  if (!lenis || state.bound) return;
  state.bound = true;

  const onScroll = (): void => {
    if (state.snapping) return;
    if (!isDesktopMotion() || prefersReducedMotion()) return;
    if (state.timer) clearTimeout(state.timer);
    state.timer = setTimeout(() => {
      state.timer = null;
      const sections = [...document.querySelectorAll<HTMLElement>("[data-snap]")].map((el) => {
        const rect = el.getBoundingClientRect();
        return { top: rect.top + window.scrollY, height: rect.height };
      });
      const target = pickSnapTarget(sections, window.scrollY, window.innerHeight);
      if (target === null) return;
      state.snapping = true;
      lenis.scrollTo(target, {
        duration: DUR.l,
        easing: (t: number) => 1 - Math.pow(1 - t, 3),
        onComplete: () => {
          state.snapping = false;
        },
      });
      // Safety: never leave the gate closed if scrollTo is superseded.
      setTimeout(() => {
        state.snapping = false;
      }, DUR.l * 1000 + 200);
    }, SETTLE_MS);
  };

  state.onScroll = onScroll;
  lenis.on("scroll", onScroll);
}

export function destroySnap(): void {
  const lenis = getLenis();
  if (lenis && state.onScroll) lenis.off("scroll", state.onScroll);
  if (state.timer) clearTimeout(state.timer);
  state.timer = null;
  state.bound = false;
  state.snapping = false;
  state.onScroll = null;
}
