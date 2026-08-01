# Bilingual — how the two languages work

Added 2026-08-01. English and Arabic, one URL each page, no `/ar` tree.

## The mechanism

Both languages are rendered into the DOM; CSS hides the inactive one, keyed on
`html[data-locale]`. That is the whole trick, and it was chosen over the two
obvious alternatives for concrete reasons:

| Approach | Why not |
|---|---|
| `/ar/...` route tree | Doubles the routes, changes every URL, breaks the redirects already in `next.config.ts` |
| `cookies()` read on the server | Opts every route out of static rendering — the build currently prerenders 27 pages |
| Client-side context + effect | A visible flash of English on every page load for every Arabic reader |

What we do instead:

1. `src/i18n/locale.ts` exports `LOCALE_BOOT_SCRIPT`, a blocking script in
   `<head>` that reads `localStorage` and sets `lang`, `dir` and `data-locale`
   on `<html>` **before first paint**. `<html>` carries
   `suppressHydrationWarning` because that rewrite is deliberate.
2. `src/i18n/T.tsx` — `<T en="…" ar="…" />` renders both branches;
   `<U k="…" />` does the same from the `UI` dictionary.
3. `globals.css` hides the inactive branch with `display: none`, which removes
   it from the accessibility tree and from find-in-page too — a reader, and a
   screen reader, sees exactly one language.
4. `src/i18n/LocaleSwitch.tsx` — the `ع / EN` control in the nav. Sets the
   attributes and persists the choice.

**The one rule this imposes:** translated text must be *rendered*, never passed
as a string into an attribute. `alt`, `aria-label` and `title` cannot hold two
languages. Where a translated attribute is genuinely needed, the component has
to become a client component and read the locale.

## Typography and direction

- Futura has no Arabic coverage. The Arabic branch gets Noto Kufi Arabic
  (already loaded for Diana's own Arabic strings) via `[lang="ar"]`.
- Futura's negative tracking is a Latin decision; Arabic is a connected script,
  so `letter-spacing` is reset to 0 and the line-height opened in RTL.
- `.meta`'s uppercase is a Latin register. Arabic has no case, so the Arabic
  branch drops `text-transform` and takes its rhythm from size and tracking.
- Numerals stay Latin in both languages, isolated with `unicode-bidi: isolate`.
  Every year and count on this site is transcribed from Diana's own material,
  which uses Latin digits.

## Arabic is never character-split

`motion/split-text.ts` splits display headings into one span per character.
Applied to Arabic that destroys the joining forms *and* the visual order — the
design index headline rendered as `lairotide ,ytitnedI`. Two guards now exist:

- `isArabic()` — any element containing Arabic falls back to line splitting,
  which keeps whole words intact
- `splitUnits()` — a bilingual element is never split as one unit. Splitting the
  parent flattened both branches into a single run of text, which is how English
  and Arabic ended up rendered on top of each other, mirrored.

Both were caught by `scripts/qa-locale.mjs`, not by reading the code.

## QA

```
node scripts/qa-locale.mjs
```

Loads all six routes in both languages at 1440 / 1024 / 390 and checks, per
combination: document direction, horizontal overflow, clipped text, canvases
mounted, console errors, and language leakage (any branch of the wrong language
still visible). Screenshots in `docs/qa-screens/locale/`.

Last run: **36/36 combinations clean** — no overflow, no clipped text, no
leakage, no console errors, direction correct in both.

## What is not translated yet

The CV narrative and the 27 project bodies. See `docs/CONTENT_GAPS.md` —
they need Diana's own Arabic rather than a translation of her English.

## Landmark labels stay English

`aria-label` takes a string, and the mechanism above renders two branches — so
a landmark cannot be bilingual through `<T>`. The obvious workaround, a
concatenated `aria-label="Next project / المشروع التالي"`, is worse than the
problem: a screen reader announces both, every time. It also silently broke the
packaging asset-isolation test, whose exclusion selector matched the old label.

Landmark labels are therefore English in both locales. Closing this properly
means `aria-labelledby` pointing at a visible bilingual heading, section by
section — worth doing, not yet done.
