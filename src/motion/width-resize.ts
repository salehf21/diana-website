import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Shared width-change resize bus (QA §6 follow-up): the master timeline and
 * dom-fx used to run two independent 250ms-debounced resize handlers, each
 * ending in its own `ScrollTrigger.refresh()`. Here ONE debounced handler
 * runs every subscriber's rebuild, then refreshes ONCE. Height-only resizes
 * (mobile URL-bar collapse) never fire (amendment 7).
 */

const DEBOUNCE_MS = 250;

interface WidthResizeBus {
  listeners: Set<() => void>;
  bound: boolean;
  lastWidth: number;
  timer: ReturnType<typeof setTimeout> | null;
}

declare global {
  var __dianaWidthResize: WidthResizeBus | undefined;
}

const bus: WidthResizeBus = (globalThis.__dianaWidthResize ??= {
  listeners: new Set(),
  bound: false,
  lastWidth: 0,
  timer: null,
});

function handleResize(): void {
  if (bus.timer !== null) clearTimeout(bus.timer);
  bus.timer = setTimeout(() => {
    bus.timer = null;
    if (window.innerWidth === bus.lastWidth) return;
    bus.lastWidth = window.innerWidth;
    for (const listener of [...bus.listeners]) listener();
    ScrollTrigger.refresh();
  }, DEBOUNCE_MS);
}

/** Subscribe a rebuild callback. Returns an unsubscribe function. */
export function onWidthResize(listener: () => void): () => void {
  bus.listeners.add(listener);
  if (!bus.bound) {
    bus.bound = true;
    bus.lastWidth = window.innerWidth;
    window.addEventListener("resize", handleResize);
  }
  return () => {
    bus.listeners.delete(listener);
  };
}
