import type { Metadata } from "next";
import type { CSSProperties, ReactNode } from "react";

import { PageFlock } from "@/components/PageFlock";
import { T, U } from "@/i18n/T";
import { UI, type UIKey } from "@/i18n/terms";
import { TransitionLink } from "@/components/TransitionLink";
import { AmmanClock } from "@/components/AmmanClock";
import { ContactForm } from "@/components/ContactForm";
import { CONTACT, TEACHING_STREAMS } from "@/data/cv";

export const metadata: Metadata = {
  title: "Contact — Diana Habashneh",
  description:
    "Get in touch with Diana Habashneh — Amman, Jordan. Art direction, design systems, installations, and creative training.",
};

interface CallLine {
  key: UIKey;
  value: string;
  href: string;
}

/**
 * The two lines a reader came here for. They are lifted out of the ledger and
 * set at display scale, because on a contact page the address *is* the
 * subject: leaving it as a 20px value in the third row of a table is the tell
 * that the page was assembled from a component instead of composed.
 */
const CALL: CallLine[] = [
  { key: "email", value: CONTACT.email, href: `mailto:${CONTACT.email}` },
  { key: "phone", value: CONTACT.phone, href: `tel:${CONTACT.phoneHref}` },
];

interface RegisterLine {
  key: UIKey;
  en: string;
  ar: string;
  href?: string;
}

/** Everything the address is not: archival, small, and read once. */
const REGISTER: RegisterLine[] = [
  { key: "basedInLabel", en: CONTACT.city, ar: "عمّان، الأردن" },
  { key: "languages", en: CONTACT.languages, ar: UI.languagesValue.ar },
  { key: "linkedin", en: CONTACT.linkedin, ar: CONTACT.linkedin, href: CONTACT.linkedinHref },
];

/**
 * Unequal spans on unequal columns. Three four-column blocks would be a card
 * grid with the cards switched off, and it would read as one; set at 1, 5 and
 * 10 of twelve, with the last block landing on the end margin, the same three
 * facts read as a masthead.
 */
const REGISTER_PLACE = [
  "lg:col-span-3",
  "lg:col-span-4 lg:col-start-5",
  "lg:col-span-3 lg:col-start-10",
];

/**
 * Every address on the page is this one anchor at whatever size its register
 * asks for. Defining it once is what keeps the underline, the pointer
 * affordance and the external-link handling from drifting apart between the
 * archival block at the top and the display pair below it.
 *
 * `dir` is forced Latin: a phone number set inside an RTL paragraph reorders
 * its groups, and an email address is never Arabic in either language.
 */
function Address({
  href,
  className,
  style,
  children,
}: {
  href: string;
  className?: string;
  style?: CSSProperties;
  children: ReactNode;
}) {
  const external = href.startsWith("http");
  return (
    <a
      href={href}
      dir="ltr"
      className={`line-link${className ? ` ${className}` : ""}`}
      style={style}
      data-cursor="view"
      {...(external ? { target: "_blank", rel: "noreferrer noopener" } : {})}
    >
      {children}
    </a>
  );
}

/**
 * Contact is the quiet end of the system — no gallery, no scrub, one image.
 * That image is Diana's own illustrated mark from her portfolio deck, which is
 * the closest thing to a portrait in the delivered material and is hers.
 *
 * The page sits inside the scanline flock: forms enter from the right, cross
 * the foreground and recede toward a vanishing point left of centre. It is the
 * one page about departure and arrival — a city, a clock, an address — and the
 * only page the scene appears on.
 *
 * The composition follows the veil rather than the viewport. `.veil-contact`
 * is a left-weighted gradient on desktop and a vertical one on narrow screens
 * (globals.css), so all type lives in the first two thirds of the measure and
 * the one opaque element — the mark, which carries its own ink ground — is the
 * only thing allowed out into the open scene at the end margin.
 *
 * Diana asked for a form in her brief. There is one now, and it is a mail
 * *composer* rather than a transport: nothing on this site has a backend to
 * receive a submission, so the form hands the finished message to the visitor's
 * own mail client instead of posting it into nothing. The reasoning, and the
 * one function that would have to change if a real endpoint is ever bought, are
 * documented in src/components/ContactForm.tsx.
 *
 * It is placed after the display address rather than before it. The address is
 * still the subject of the page — a reader who wants to write from their own
 * client should not have to scroll past a form to find it — and the form reads
 * as the second, longer way to do the same thing.
 */
export default function Contact() {
  return (
    <main id="main">
      <section
        data-bg="dark"
        className="relative min-h-svh overflow-hidden px-[var(--page-pad)] pt-32 pb-[var(--band-m)] md:pt-44"
      >
        <PageFlock variant="contact" />
        {/* Left-weighted veil: the contact details sit on the left, the scene's
            negative space on the right, so the type never fights the flock.
            Narrow screens get a vertical variant (globals.css). */}
        <div aria-hidden="true" className="veil-contact absolute inset-0" />
        <div className="relative z-10">
          {/* Masthead: the page's name and the city's clock, held apart by the
              measure rather than by a line drawn between them. Every hairline
              on this page has gone — six of them, one under each block, which
              turned a contact page into a spreadsheet. */}
          <div className="flex flex-wrap items-baseline justify-between gap-x-6 gap-y-2">
            <p className="meta opacity-55" data-reveal="fade">
              <U k="contact" />
            </p>
            <span className="opacity-40" data-reveal="fade">
              <AmmanClock />
            </span>
          </div>

          <dl className="mt-[var(--band-m)] grid gap-x-8 gap-y-5 lg:grid-cols-12">
            {REGISTER.map((line, i) => (
              <div key={line.key} className={REGISTER_PLACE[i]} data-reveal="fade">
                <dt className="meta opacity-40">
                  <U k={line.key} />
                </dt>
                <dd className="mt-2 text-sm break-words">
                  {line.href ? (
                    <Address href={line.href}>{line.en}</Address>
                  ) : (
                    <T en={line.en} ar={line.ar} />
                  )}
                </dd>
              </div>
            ))}
          </dl>

          {/* The invitation is indented off the start margin and the address
              below it is not: the largest words on the page float inboard while
              the thing the reader actually came for hangs on the page edge.
              Centring the pair under each other was the obvious move, and it is
              the one that made this page look generated. */}
          {/*
            One invitation, in one language.

            This used to be a pair: the headline in the page's language and,
            above it, the same words in the other script as a decorative
            companion. It is a tempting device on a bilingual site and it is
            wrong — it puts two scripts on screen at once for a reader who
            chose one, and it is exactly what the client rejected. Whichever
            language is selected, this page is now entirely in it.
          */}
          <div className="mt-[var(--band-l)] lg:ms-[8%]" data-reveal="fade">
            <h1 className="display display-heavy" style={{ fontSize: "var(--display-l)" }}>
              <span data-reveal="chars">
                <T en="Let’s talk" ar="تعال نحكي" />
              </span>
            </h1>
          </div>

          <div className="mt-[var(--band-l)] grid items-start gap-x-10 gap-y-[var(--band-m)] lg:grid-cols-12">
            {/* The pair. Two rows, deliberately not the same row twice: the
                email's rule runs out past the start margin to the sheet edge
                and its type sits on the margin, the phone is pulled to the far
                end of the same measure. Between them they draw the width of the
                column without either one being centred in it. */}
            <dl className="lg:col-span-8">
              {CALL.map((line, i) => (
                <div
                  key={line.key}
                  className={
                    i === 0
                      ? "bleed-s ps-[var(--page-pad)] pb-[var(--band-m)]"
                      : "text-end"
                  }
                  data-reveal="fade"
                >
                  <dt className="meta opacity-40">
                    <U k={line.key} />
                  </dt>
                  <dd className="mt-3">
                    <Address
                      href={line.href}
                      className="display"
                      style={{
                        // Sized to its own string rather than to a shared rung:
                        // twenty-five characters of an address and sixteen of a
                        // number cannot take the same clamp without one of them
                        // either overrunning the measure or looking timid.
                        fontSize:
                          i === 0
                            ? "clamp(1.35rem, 3.8vw, 3.25rem)"
                            : "clamp(1.5rem, 4.4vw, 3.9rem)",
                      }}
                    >
                      {line.value}
                    </Address>
                  </dd>
                </div>
              ))}
            </dl>

            {/* Diana's mark, off-grid on both axes: pulled up across the join
                into the band of the headline, and run off the end margin so it
                belongs to the page rather than sitting framed in the middle of
                a column. It is the one opaque plate here — its own ink ground
                matches the section — so it is the only element that can stand
                outside the veil, in the open part of the scene. */}
            <figure
              // Below the twelve-column grid the mark is held to two thirds of
              // the measure and pushed to the end margin rather than allowed to
              // run the full width: a plate this size on a phone stops being a
              // detail on the page and becomes the page.
              className="bleed-e lift ms-auto w-[min(26rem,78%)] [--lift:0rem] lg:ms-0 lg:w-auto lg:col-span-4 lg:col-start-9 lg:[--lift:9rem]"
              data-reveal="fade"
            >
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src="/assets/authored/diana-mark-600.webp"
                alt="Diana Habashneh's own illustrated mark: a figure in a white headscarf with open hands, one holding a pen, ringed by a gold sunburst"
                width={600}
                height={488}
                loading="lazy"
                decoding="async"
                className="w-full"
                data-asset-width={600}
                data-asset-key="authored/diana-mark"
              />
              <figcaption className="caption mt-3 pe-[var(--page-pad)] text-start">
                <U k="herOwnMark" />
              </figcaption>
            </figure>
          </div>

          {/* The form takes the same six columns the display address opens on
              and no label opposite it, which is deliberately not the skeleton
              the teaching streams below use: two consecutive blocks built as
              label-against-column would turn the end of this page into a table
              of contents. It stays inside the first half of the measure because
              that is where `.veil-contact` is deepest — a text field over the
              open part of the flock would be unreadable. */}
          <div className="mt-[var(--band-xl)] grid gap-x-10 lg:grid-cols-12">
            <div className="lg:col-span-6" data-reveal="fade">
              <ContactForm />
            </div>
          </div>

          {/* The dense passage, and the only one on the page: three streams read
              as label and value against a narrow measure, immediately after the
              largest and quietest thing here. The contrast between the two is
              the point — a page where every block has the same density is the
              page the client sent back. */}
          <div className="mt-[var(--band-xl)] grid gap-x-8 gap-y-4 lg:grid-cols-12">
            <p className="meta opacity-40 lg:col-span-2" data-reveal="fade">
              <U k="alsoAvailableFor" />
            </p>
            <ul className="lg:col-span-6 lg:col-start-3">
              {TEACHING_STREAMS.map((s) => (
                <li
                  key={s.title}
                  className="grid gap-x-6 gap-y-1 pb-[var(--band-s)] sm:grid-cols-[minmax(0,11rem)_minmax(0,1fr)]"
                  data-reveal="fade"
                >
                  {/* Both lines carry more ink than the same passage would on a
                      flat ground: this is the one block of small type that sits
                      over the flock rather than over the deepest part of the
                      veil. */}
                  <p className="text-sm opacity-90">
                    <T en={s.title} ar={s.titleAr} />
                  </p>
                  <p className="text-sm opacity-60">
                    <T en={s.body} ar={s.bodyAr} />
                  </p>
                </li>
              ))}
            </ul>
          </div>

          <div className="mt-[var(--band-xl)] flex flex-wrap items-baseline justify-between gap-x-8 gap-y-4">
            {/* The reveal stays on the pair of controls, exactly where it was
                before this page was recomposed. The imprint beside them was
                never animated and is not animated now. */}
            <div className="flex flex-wrap items-baseline gap-x-4" data-reveal="fade">
              <a
                href={CONTACT.cv}
                download
                className="bracket-link bracket-flush"
                data-cursor="view"
              >
                <U k="downloadCv" />
              </a>
              <TransitionLink href="/about" className="bracket-link">
                <U k="aboutDiana" />
              </TransitionLink>
            </div>
            <p className="meta opacity-40">
              © <T en="Diana Habashneh" ar="ديانا حباشنة" />
            </p>
          </div>
        </div>
      </section>
    </main>
  );
}
