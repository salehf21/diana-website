/**
 * Bilingual mechanism.
 *
 * Both languages are rendered into the DOM and one is hidden with CSS keyed on
 * `html[data-locale]`. That choice is deliberate and it buys three things this
 * site needs:
 *
 *   · every route stays statically rendered — no `cookies()`, no dynamic
 *     rendering, no duplicated `/ar` route tree, no URL changes
 *   · no hydration mismatch, because the server emits the same markup either way
 *   · no flash of the wrong language, because the locale is applied to
 *     <html> by a blocking script before first paint
 *
 * The cost is that both strings are in the DOM. `display: none` removes the
 * hidden one from the accessibility tree as well as the page, so screen
 * readers and find-in-page see exactly one language, and the extra bytes are
 * immaterial for a portfolio.
 *
 * The direct consequence: translated text must be *rendered*, never passed as
 * a string into an attribute. Anything that needs a translated attribute has
 * to be a client component reading `useLocale()`.
 */

export const LOCALES = ["en", "ar"] as const;
export type Locale = (typeof LOCALES)[number];

export const DEFAULT_LOCALE: Locale = "en";
export const STORAGE_KEY = "diana-locale";

export const DIRECTION: Record<Locale, "ltr" | "rtl"> = {
  en: "ltr",
  ar: "rtl",
};

export const LOCALE_LABEL: Record<Locale, string> = {
  en: "EN",
  ar: "ع",
};

/** Full names, each written in its own language — never "Arabic" in English. */
export const LOCALE_NAME: Record<Locale, string> = {
  en: "English",
  ar: "العربية",
};

export function isLocale(value: unknown): value is Locale {
  return typeof value === "string" && (LOCALES as readonly string[]).includes(value);
}

/**
 * Applies a locale to the document. Used by the pre-paint script and by the
 * switcher, so there is exactly one definition of what "being in Arabic" means.
 */
export function applyLocale(locale: Locale): void {
  const root = document.documentElement;
  root.dataset.locale = locale;
  root.lang = locale;
  root.dir = DIRECTION[locale];
}

/**
 * Runs blocking in <head>. Kept as a string because it must execute before the
 * first paint — a React effect runs after, which is a visible flash of English
 * for every Arabic visitor on every navigation.
 */
export const LOCALE_BOOT_SCRIPT = `(function(){try{
var l=localStorage.getItem(${JSON.stringify(STORAGE_KEY)});
if(l!=="ar"&&l!=="en")l=${JSON.stringify(DEFAULT_LOCALE)};
var r=document.documentElement;r.setAttribute("data-locale",l);r.lang=l;r.dir=l==="ar"?"rtl":"ltr";
}catch(e){}})();`;
