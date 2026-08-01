import type { Metadata } from "next";
import { Cairo } from "next/font/google";
import "./globals.css";

import { Chrome } from "@/components/Chrome";
import { DEFAULT_LOCALE, DIRECTION, LOCALE_BOOT_SCRIPT } from "@/i18n/locale";
import { U } from "@/i18n/T";

/**
 * Latin type is licensed Futura LT, self-hosted (src/app/fonts.css).
 * Only Arabic comes from a webfont service — Futura has no Arabic coverage,
 * and every Arabic string on the site is quoted from Diana's own material.
 *
 * Cairo carries every Arabic glyph on the site. It is the client's choice and
 * a good one: a contemporary Arabic sans with open counters and a real weight
 * range, drawn for text rather than for signage — unlike the Kufi this
 * replaced, which squared everything off and turned a paragraph into a wall.
 *
 * Latin never renders in Cairo and Arabic never renders in Futura. That is
 * arranged by stack order rather than by a rule per element: every register in
 * globals.css lists Futura first and Cairo second, and since Futura carries no
 * Arabic and Cairo is not asked for Latin, each script resolves to its own face
 * in both languages, including inside a mixed line.
 */
const arabic = Cairo({
  variable: "--font-arabic",
  subsets: ["arabic"],
  /* Five weights because the Arabic interface uses the same range the Latin
     one does — 300 for the quiet register, 500 for display, 700 for the one
     heaviest line. Faking a weight the file does not carry is what produces
     the smeared synthetic bold that gives Arabic web type away. */
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "Diana Habashneh — Artist, Designer, Maker",
  description:
    "Bridging the digital, the tangible, and the educational. Art installations, cultural initiatives, bilingual design systems, and creative training from Amman.",
};

/** Only the two cuts above the fold: body text and the display headline. */
const PRELOAD = ["FuturaLT-Book", "FuturaLT-Bold"];

export default function RootLayout({
  children,
}: Readonly<{ children: React.ReactNode }>) {
  return (
    <html
      lang={DEFAULT_LOCALE}
      dir={DIRECTION[DEFAULT_LOCALE]}
      data-locale={DEFAULT_LOCALE}
      className={`${arabic.variable} antialiased`}
      // The pre-paint script rewrites lang/dir/data-locale before React
      // hydrates, which is the whole point of it. Without this, React reports
      // the difference it deliberately caused as a hydration mismatch.
      suppressHydrationWarning
    >
      <head>
        {/* Blocking, and first: it rewrites lang/dir/data-locale from the
            stored preference before anything paints. A React effect would run
            after paint, which is a visible flash of English on every page for
            every Arabic visitor. */}
        <script dangerouslySetInnerHTML={{ __html: LOCALE_BOOT_SCRIPT }} />
        {PRELOAD.map((f) => (
          <link
            key={f}
            rel="preload"
            href={`/fonts/${f}.woff2`}
            as="font"
            type="font/woff2"
            crossOrigin="anonymous"
          />
        ))}
      </head>
      <body>
        <a href="#main" className="diana-skip-link">
          <U k="skipToContent" />
        </a>
        <Chrome>{children}</Chrome>
        {/* The sheet the site is printed on (globals.css "paper stock"). One
            fixed layer over the whole document, above the chrome and below the
            transition wipe, so a route change turns the page rather than
            sliding it out from under the paper. Decorative and inert. */}
        <div className="paper-sheet" aria-hidden="true" />
      </body>
    </html>
  );
}
