import { ScrollTrigger } from "gsap/ScrollTrigger";

/**
 * Scroll-driven per-element theme switching (Son Daven §4, simplified):
 * every [data-theme-watch] element (header, cursor pill, progress chip) swaps
 * `.on-dark` / `.on-light` classes when a [data-bg] section crosses the
 * element's own vertical midline. Colors crossfade via CSS transition.
 */

interface ThemeScrollState {
  triggers: ScrollTrigger[];
}

declare global {
  var __dianaThemeScroll: ThemeScrollState | undefined;
}

const state: ThemeScrollState = (globalThis.__dianaThemeScroll ??= { triggers: [] });

function apply(el: HTMLElement, theme: string): void {
  el.classList.toggle("on-dark", theme === "dark");
  el.classList.toggle("on-light", theme !== "dark");
}

export function buildThemeScroll(): void {
  teardownThemeScroll();
  const watchers = [...document.querySelectorAll<HTMLElement>("[data-theme-watch]")];
  const sections = [...document.querySelectorAll<HTMLElement>("[data-bg]")];
  if (watchers.length === 0 || sections.length === 0) return;

  for (const watcher of watchers) {
    const rect = watcher.getBoundingClientRect();
    const mid = Math.round(rect.top + rect.height / 2);
    for (const section of sections) {
      const theme = section.dataset.bg === "dark" ? "dark" : "light";
      state.triggers.push(
        ScrollTrigger.create({
          trigger: section,
          start: `top top+=${mid}`,
          end: `bottom top+=${mid}`,
          onToggle(self) {
            if (self.isActive) apply(watcher, theme);
          },
        }),
      );
    }
  }
  // Initial state: whichever section currently covers the watcher.
  ScrollTrigger.refresh();
}

export function teardownThemeScroll(): void {
  for (const st of state.triggers) st.kill();
  state.triggers = [];
}
