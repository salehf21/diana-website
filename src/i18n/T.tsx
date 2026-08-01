import type { ReactNode } from "react";

/**
 * A bilingual string. Renders both languages; CSS hides the inactive one
 * (globals.css, keyed on `html[data-locale]`).
 *
 *     <T en="Design" ar="تصميم" />
 *
 * `lang` and `dir` are set per branch, so a mixed paragraph stays correct even
 * before the document direction changes, and the Arabic branch picks up the
 * Arabic face without any extra class.
 *
 * Use `<Bi>` when the two branches need different markup rather than different
 * strings — a line break that only Arabic needs, a differently ordered pair.
 */
export function T({ en, ar }: { en: ReactNode; ar: ReactNode }) {
  return (
    <>
      <span data-lang="en" lang="en" dir="ltr">
        {en}
      </span>
      <span data-lang="ar" lang="ar" dir="rtl" className="lang-ar">
        {ar}
      </span>
    </>
  );
}

/** Block-level variant, for whole paragraphs or groups. */
export function Bi({ en, ar }: { en: ReactNode; ar: ReactNode }) {
  return (
    <>
      <div data-lang="en" lang="en" dir="ltr">
        {en}
      </div>
      <div data-lang="ar" lang="ar" dir="rtl" className="lang-ar">
        {ar}
      </div>
    </>
  );
}

/**
 * A bilingual pair as a plain object, for data files. Rendering is still done
 * through <T>; this only keeps the two strings together at the source.
 */
export interface Bilingual {
  en: string;
  ar: string;
}

export const bi = (en: string, ar: string): Bilingual => ({ en, ar });

/* ------------------------------------------------------------- helpers --- */

import { UI, type UIKey } from "./terms";

/**
 * A UI string by key: `<U k="downloadCv" />`. Keeps the two languages in
 * terms.ts and the call site short enough to read.
 */
export function U({ k }: { k: UIKey }) {
  const s = UI[k];
  return <T en={s.en} ar={s.ar} />;
}
