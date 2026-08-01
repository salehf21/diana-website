"use client";

import { useSyncExternalStore } from "react";

import {
  applyLocale,
  DEFAULT_LOCALE,
  isLocale,
  LOCALE_LABEL,
  LOCALE_NAME,
  LOCALES,
  STORAGE_KEY,
  type Locale,
} from "./locale";

/**
 * The language control: two glyphs and a hairline, sitting in the nav row as
 * if it were a fifth destination. Not a button, not a dropdown, not a flag —
 * a switch that size would announce itself louder than the four pages beside it.
 *
 * The document is already in the right language before this mounts (the
 * pre-paint script in the layout does that), so this component's only jobs are
 * to show which language is active and to change it.
 *
 * <html data-locale> is the single source of truth — the pre-paint script sets
 * it before React exists, so React must read it rather than own it. Subscribing
 * to the attribute (same pattern as the gallery's media queries) also means
 * anything else that changes the locale keeps this control in sync for free.
 */

function subscribe(onChange: () => void): () => void {
  const observer = new MutationObserver(onChange);
  observer.observe(document.documentElement, {
    attributes: true,
    attributeFilter: ["data-locale"],
  });
  return () => observer.disconnect();
}

function readLocale(): Locale {
  const current = document.documentElement.dataset.locale;
  return isLocale(current) ? current : DEFAULT_LOCALE;
}

export function LocaleSwitch({ className = "" }: { className?: string }) {
  const locale = useSyncExternalStore(subscribe, readLocale, () => DEFAULT_LOCALE);

  const choose = (next: Locale): void => {
    if (next === locale) return;
    applyLocale(next);
    try {
      localStorage.setItem(STORAGE_KEY, next);
    } catch {
      // Private mode: the switch still works for this page view.
    }
  };

  return (
    <div
      className={`meta ms-1 flex items-center gap-1 text-[0.68rem] leading-none sm:ms-2 ${className}`}
      role="group"
      aria-label="Language"
    >
      {LOCALES.map((code, i) => (
        <span key={code} className="flex items-center">
          {i > 0 ? (
            <span aria-hidden="true" className="mx-1 opacity-30">
              /
            </span>
          ) : null}
          <button
            type="button"
            lang={code}
            onClick={() => choose(code)}
            aria-pressed={locale === code}
            title={LOCALE_NAME[code]}
            className={`cursor-pointer whitespace-nowrap transition-opacity duration-200 ${
              locale === code ? "opacity-100 underline underline-offset-4" : "opacity-45 hover:opacity-80"
            } ${code === "ar" ? "text-[0.95rem]" : ""}`}
          >
            {LOCALE_LABEL[code]}
            <span className="sr-only"> — {LOCALE_NAME[code]}</span>
          </button>
        </span>
      ))}
    </div>
  );
}
