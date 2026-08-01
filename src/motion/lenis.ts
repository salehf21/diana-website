import gsap from "gsap";
import { ScrollTrigger } from "gsap/ScrollTrigger";
import Lenis from "lenis";

/**
 * Lenis singleton — the ONLY scroll authority (ported pattern, see
 * docs/CIAO_STYLE_PATTERNS.md §2). gsap.ticker drives raf so Lenis,
 * ScrollTrigger and tweens share one clock; normalizeScroll never used.
 * Singleton on globalThis survives StrictMode/HMR.
 */

export const SCROLL_SECONDS = 1.2;
export const cubicOut = (t: number): number => 1 - Math.pow(1 - t, 3);

interface LenisSingleton {
  lenis: Lenis | null;
  tickerFn: ((time: number) => void) | null;
  locked: boolean;
}

declare global {
  var __dianaLenis: LenisSingleton | undefined;
}

const state: LenisSingleton = (globalThis.__dianaLenis ??= {
  lenis: null,
  tickerFn: null,
  locked: false,
});

export function initLenis(): Lenis {
  if (state.lenis) return state.lenis;

  gsap.registerPlugin(ScrollTrigger);
  ScrollTrigger.config({ ignoreMobileResize: true });

  const reducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
  const lenis = new Lenis({
    autoRaf: false,
    syncTouch: true,
    smoothWheel: !reducedMotion,
    anchors: { duration: SCROLL_SECONDS, easing: cubicOut },
  });
  lenis.on("scroll", ScrollTrigger.update);

  const tickerFn = (time: number): void => {
    lenis.raf(time * 1000);
  };
  gsap.ticker.add(tickerFn);
  gsap.ticker.lagSmoothing(0);

  state.lenis = lenis;
  state.tickerFn = tickerFn;
  return lenis;
}

export function getLenis(): Lenis | null {
  return state.lenis;
}

const prevent = (event: Event): void => {
  if (state.locked && event.cancelable) event.preventDefault();
};

/** Hard scroll lock: lenis.stop() + capture-phase preventDefault (belt & braces). */
export function lockScroll(): void {
  if (state.locked) return;
  state.locked = true;
  state.lenis?.stop();
  window.addEventListener("wheel", prevent, { passive: false, capture: true });
  window.addEventListener("touchmove", prevent, { passive: false, capture: true });
}

export function unlockScroll(): void {
  if (!state.locked) return;
  state.locked = false;
  window.removeEventListener("wheel", prevent, { capture: true });
  window.removeEventListener("touchmove", prevent, { capture: true });
  state.lenis?.start();
}

export function scrollToTarget(target: string | number, duration = SCROLL_SECONDS): void {
  state.lenis?.scrollTo(target, { duration, easing: cubicOut });
}

export function destroyLenis(): void {
  if (state.tickerFn) gsap.ticker.remove(state.tickerFn);
  state.lenis?.destroy();
  state.lenis = null;
  state.tickerFn = null;
  state.locked = false;
}
