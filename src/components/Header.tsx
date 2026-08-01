"use client";

import { usePathname } from "next/navigation";
import { useEffect, useRef } from "react";
import gsap from "gsap";

import { LocaleSwitch } from "@/i18n/LocaleSwitch";
import { T } from "@/i18n/T";
import { DUR, GSAP_EASE } from "@/motion/tokens";

import { TransitionLink } from "./TransitionLink";

/** The four primary destinations (CHANGE_REQUEST_02 §1). */
const NAV = [
  { href: "/design", en: "design", ar: "تصميم" },
  { href: "/art", en: "art", ar: "فن" },
  { href: "/about", en: "about", ar: "عن ديانا" },
  { href: "/contact", en: "contact", ar: "تواصل" },
] as const;

/**
 * Fixed header: wordmark + the four bracket links. Theme-aware via theme-scroll
 * ([data-theme-watch]); hides on scroll-down, returns on scroll-up (SD §8),
 * ignoring deltas < 40px.
 */
export function Header() {
  const ref = useRef<HTMLElement>(null);
  const pathname = usePathname();

  useEffect(() => {
    const el = ref.current;
    if (!el) return;
    // NOTE: this child effect runs BEFORE Chrome's boot effect creates Lenis
    // (React runs effects bottom-up), so everything binds on native scroll —
    // Lenis mirrors its position into window.scrollY every frame.
    let lastY = 0;
    let hidden = false;
    const onScroll = (): void => {
      const scroll = window.scrollY;
      // Scrim once content scrolls under the chrome (QA: legibility over media).
      el.classList.toggle("header-scrimmed", scroll > 80);
      const delta = scroll - lastY;
      if (Math.abs(delta) < 40) return;
      lastY = scroll;
      const shouldHide = delta > 0 && scroll > 140;
      if (shouldHide === hidden) return;
      hidden = shouldHide;
      gsap.to(el, {
        yPercent: shouldHide ? -110 : 0,
        duration: DUR.s,
        ease: shouldHide ? GSAP_EASE.in : GSAP_EASE.out,
        overwrite: "auto",
      });
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
    };
  }, []);

  return (
    <header
      ref={ref}
      data-theme-watch
      className="on-light fixed inset-x-0 top-0 flex items-center justify-between gap-2 px-[var(--page-pad)] py-4 sm:py-5"
      style={{ zIndex: "var(--z-chrome)" }}
    >
      <TransitionLink
        href="/"
        className="display shrink-0 text-[0.82rem] whitespace-nowrap sm:text-lg"
        aria-label="Diana Habashneh"
      >
        {/* Her name is her name in both languages; only the script changes. */}
        <T en="Diana Habashneh" ar="ديانا حباشنة" />
      </TransitionLink>
      <nav className="flex items-center gap-0 sm:gap-1" aria-label="Main">
        {NAV.map((item) => (
          <TransitionLink
            key={item.href}
            href={item.href}
            aria-current={
              pathname === item.href || pathname.startsWith(`${item.href}/`) ? "page" : undefined
            }
            className={`bracket-link ${
              pathname === item.href || pathname.startsWith(`${item.href}/`)
                ? "opacity-100"
                : "opacity-70"
            }`}
          >
            <T en={item.en} ar={item.ar} />
          </TransitionLink>
        ))}
        {/* Fifth item in the row, deliberately smaller than the four pages. */}
        <LocaleSwitch />
      </nav>
    </header>
  );
}
