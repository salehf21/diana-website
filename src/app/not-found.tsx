import { TransitionLink } from "@/components/TransitionLink";
import { T, U } from "@/i18n/T";

export default function NotFound() {
  return (
    <main id="main" data-bg="dark" className="flex min-h-svh flex-col items-center justify-center gap-8 px-[var(--page-pad)]" style={{ background: "var(--ink)", color: "var(--bone)" }}>
      {/* The page's only heading is a numeral, and a numeral names nothing when
          it is spoken. This carries the page's real name for assistive tech in
          whichever language the visitor is reading, without putting a second
          line of type on a page whose whole argument is that it is empty. */}
      <h1 className="sr-only">
        <U k="notFoundTitle" />
      </h1>
      <p className="display" style={{ fontSize: "var(--display-l)" }}>
        404
      </p>
      <p className="opacity-70">
        {/* "Thread" is the site's own metaphor — every case here is stitched,
            rust-printed or embroidered — so the Arabic keeps the thread rather
            than flattening it to "the page does not exist". */}
        {/* «إلى أي مكان», not «إلى مكان»: Arabic negates "anywhere" with the
            quantifier in place; without it the line reads as a clipped
            translation rather than a sentence someone would say. */}
        <T en="This thread leads nowhere." ar="هذا الخيط لا يؤدي إلى أي مكان." />
      </p>
      <TransitionLink href="/" className="bracket-link">
        <U k="backHome" />
      </TransitionLink>
    </main>
  );
}
