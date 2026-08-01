import gsap from "gsap";

import { DUR, GSAP_EASE, isDesktopMotion, prefersReducedMotion } from "./tokens";

/**
 * Cursor pill system (Olha §8): one fixed pill that trails the pointer with
 * quickTo lag, revealing via clip-path inset wipe. Labels: "view" (case
 * links), "drag" (strips), "copied" (email). Desktop pointer-fine only.
 * Elements opt in with [data-cursor="view|drag"]; copied fires imperatively.
 */

interface CursorState {
  el: HTMLDivElement | null;
  label: HTMLSpanElement | null;
  xTo: ((v: number) => void) | null;
  yTo: ((v: number) => void) | null;
  visible: boolean;
  bound: boolean;
  onMove: ((e: PointerEvent) => void) | null;
  onOver: ((e: Event) => void) | null;
  onOut: ((e: Event) => void) | null;
  hideTimer: ReturnType<typeof setTimeout> | null;
}

declare global {
  var __dianaCursor: CursorState | undefined;
}

const state: CursorState = (globalThis.__dianaCursor ??= {
  el: null,
  label: null,
  xTo: null,
  yTo: null,
  visible: false,
  bound: false,
  onMove: null,
  onOver: null,
  onOut: null,
  hideTimer: null,
});

const HIDDEN_CLIP = "inset(0% 50% 0% 50% round 999px)";
const SHOWN_CLIP = "inset(0% 0% 0% 0% round 999px)";

function show(text: string): void {
  if (!state.el || !state.label) return;
  state.label.textContent = text;
  if (state.visible) return;
  state.visible = true;
  gsap.to(state.el, {
    clipPath: SHOWN_CLIP,
    opacity: 1,
    duration: DUR.s,
    ease: GSAP_EASE.out,
  });
}

function hide(): void {
  if (!state.el || !state.visible) return;
  state.visible = false;
  gsap.to(state.el, {
    clipPath: HIDDEN_CLIP,
    opacity: 0,
    duration: DUR.s * 0.75,
    ease: GSAP_EASE.in,
  });
}

export function initCursor(): void {
  if (state.bound) return;
  if (!isDesktopMotion() || prefersReducedMotion()) return;
  if (!window.matchMedia("(pointer: fine)").matches) return;
  state.bound = true;

  const el = document.createElement("div");
  el.setAttribute("aria-hidden", "true");
  el.className = "diana-cursor-pill";
  el.style.clipPath = HIDDEN_CLIP;
  const label = document.createElement("span");
  el.appendChild(label);
  document.body.appendChild(el);
  state.el = el;
  state.label = label;

  state.xTo = gsap.quickTo(el, "x", { duration: 0.55, ease: "power3.out" });
  state.yTo = gsap.quickTo(el, "y", { duration: 0.55, ease: "power3.out" });

  state.onMove = (e: PointerEvent): void => {
    state.xTo?.(e.clientX + 18);
    state.yTo?.(e.clientY + 18);
  };
  state.onOver = (e: Event): void => {
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
    if (target?.dataset.cursor) show(target.dataset.cursor);
  };
  state.onOut = (e: Event): void => {
    const target = (e.target as HTMLElement).closest<HTMLElement>("[data-cursor]");
    if (!target) return;
    const next = (e as PointerEvent).relatedTarget as HTMLElement | null;
    if (next?.closest("[data-cursor]") === target) return;
    hide();
  };

  window.addEventListener("pointermove", state.onMove, { passive: true });
  document.addEventListener("pointerover", state.onOver);
  document.addEventListener("pointerout", state.onOut);
}

/** Imperative flash ("copied") that hides itself. */
export function flashCursor(text: string, ms = 1200): void {
  if (!state.bound) return;
  show(text);
  if (state.hideTimer) clearTimeout(state.hideTimer);
  state.hideTimer = setTimeout(hide, ms);
}

export function destroyCursor(): void {
  if (!state.bound) return;
  if (state.onMove) window.removeEventListener("pointermove", state.onMove);
  if (state.onOver) document.removeEventListener("pointerover", state.onOver);
  if (state.onOut) document.removeEventListener("pointerout", state.onOut);
  state.el?.remove();
  Object.assign(state, {
    el: null,
    label: null,
    xTo: null,
    yTo: null,
    visible: false,
    bound: false,
    onMove: null,
    onOver: null,
    onOut: null,
  });
}
