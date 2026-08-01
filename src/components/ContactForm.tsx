"use client";

import {
  useId,
  useRef,
  useState,
  type ChangeEvent,
  type FormEvent,
  type ReactNode,
} from "react";

import { T } from "@/i18n/T";
import { CONTACT } from "@/data/cv";

/**
 * The contact form, which is a mail *composer* and not a transport.
 *
 * This site is statically rendered and has no backend of any kind — no API
 * route, no serverless function, no form relay, no credentials for one. The
 * page it sits on used to carry a comment explaining that a form was left out
 * for exactly that reason: a form that POSTs into nothing and then congratulates
 * the visitor is worse than a published address, because the message is gone and
 * the sender believes it arrived.
 *
 * So submission hands the composed message to the visitor's own mail client
 * through a `mailto:` URL. That is honest end to end — the message exists in a
 * real outbox, in the sender's own sent items, and *they* press send, which the
 * copy under the button says in both languages. Nothing here ever claims a
 * delivery it did not make.
 *
 * Swapping in a real endpoint later is a one-function change: `composeHref`
 * below is the only place that knows where a message goes. Replace the body of
 * the submit handler's success branch with a `fetch` to whatever service Diana
 * picks, and everything else — the fields, the validation, the live region, the
 * bilingual copy, the RTL handling — stays exactly as it is.
 */

/* --------------------------------------------------------------- copy ---- */

/*
 * Form copy lives here rather than in src/i18n/terms.ts on purpose. That file
 * describes itself as a *controlled vocabulary*: the closed set of discipline
 * labels, role lines and chrome words that repeat across 27 projects and must
 * not drift between pages. None of these strings repeat anywhere — they are
 * page-specific prose belonging to one component, in the same way each project's
 * `taglineAr` stays with its project. Both languages are still written together,
 * side by side, which is the property that actually matters.
 *
 * The Arabic addresses the visitor in the masculine default, matching «شاهد»,
 * «مرِّر» and «تخطَّ» elsewhere in the interface: the site does not know who is
 * writing, and picking a gender for them would be a guess.
 */
interface Phrase {
  en: ReactNode;
  ar: ReactNode;
}

/** Validation messages. Each says what is wrong *and* why it is being asked. */
const PROBLEM = {
  nameMissing: {
    en: "Add your name, so Diana knows who is writing.",
    ar: "اكتب اسمك حتى تعرف ديانا من يكتب إليها.",
  },
  emailMissing: {
    en: "Add your email address, so Diana can reply to you.",
    ar: "اكتب بريدك الإلكتروني حتى تتمكن ديانا من الرد عليك.",
  },
  emailShape: {
    en: "That does not look like an email address — check for a missing @ or a typo.",
    ar: "هذا لا يبدو بريدًا إلكترونيًا صحيحًا — تحقّق من علامة @ أو من خطأ مطبعي.",
  },
  messageMissing: {
    en: "Write your message before opening your mail app.",
    ar: "اكتب رسالتك قبل فتح تطبيق البريد.",
  },
  /* Not a stylistic limit — see MAX_HREF. Past it the operating system truncates
     the handoff, which would lose the end of the message silently. */
  messageTooLong: {
    en: "This message is longer than a mail link can carry. Shorten it here, or write to the address below directly.",
    ar: "هذه الرسالة أطول مما يستطيع رابط البريد حمله. اختصرها هنا، أو اكتب إلى العنوان أدناه مباشرة.",
  },
} as const satisfies Record<string, Phrase>;

type ProblemKey = keyof typeof PROBLEM;

const COPY = {
  heading: { en: "Write to Diana", ar: "اكتب إلى ديانا" },
  name: { en: "Your name", ar: "اسمك" },
  email: { en: "Your email", ar: "بريدك الإلكتروني" },
  subject: { en: "Subject", ar: "الموضوع" },
  message: { en: "Your message", ar: "رسالتك" },
  optional: { en: "(optional)", ar: "(اختياري)" },
  /* The button says what the button does. "Send" would be a lie: this page
     cannot send anything, and the word is the whole reason a visitor would
     later wonder why they never got a reply. */
  compose: { en: "open in your mail app", ar: "افتح الرسالة في تطبيق البريد" },
  /* Stated before the click, not after it, because a person deciding whether to
     type a paragraph deserves to know where it is going. */
  howItWorks: {
    en: "This opens a message in your own mail app with these fields filled in. Nothing is sent from this page — you press send.",
    ar: "يفتح هذا رسالة في تطبيق البريد لديك مع تعبئة هذه الحقول. لا تُرسَل أي رسالة من هذه الصفحة — أنت من يضغط إرسال.",
  },
  /* The state after a successful handoff. Deliberately not a success state:
     the message has been handed over, not delivered, and the sentence stops
     exactly where the page's knowledge stops. */
  handedOff: {
    en: "Your mail app should now have this message open, unsent. Your text is still here if it did not.",
    ar: "من المفترض أن تكون الرسالة الآن مفتوحة في تطبيق البريد لديك، دون إرسال. نصّك ما زال هنا إن لم يحدث ذلك.",
  },
  fallbackBefore: { en: "No mail app? Write to ", ar: "لا يوجد تطبيق بريد؟ اكتب إلى " },
} as const satisfies Record<string, Phrase>;

/* ---------------------------------------------------------- the fields --- */

interface Values {
  name: string;
  email: string;
  subject: string;
  message: string;
}

type FieldName = keyof Values;

interface FieldSpec {
  name: FieldName;
  label: Phrase;
  type: "text" | "email";
  autoComplete: string;
  required: boolean;
  multiline?: boolean;
  /* Latin-only content, which must stay Latin-ordered even on the Arabic page —
     an address or a phone number set inside an RTL line reorders its groups.
     Same reasoning as the `Address` anchor on the contact page itself. */
  latin?: boolean;
}

const FIELDS: readonly FieldSpec[] = [
  { name: "name", label: COPY.name, type: "text", autoComplete: "name", required: true },
  {
    name: "email",
    label: COPY.email,
    type: "email",
    autoComplete: "email",
    required: true,
    latin: true,
  },
  /* The one optional field, and it is optional for a content reason rather than
     a kind one: with nothing typed here the `subject` parameter is left off the
     mailto entirely, so the mail client opens with a blank subject line the
     sender writes themselves. The alternative would be for this site to invent a
     subject on Diana's behalf, which it does not do. */
  { name: "subject", label: COPY.subject, type: "text", autoComplete: "off", required: false },
  {
    name: "message",
    label: COPY.message,
    type: "text",
    autoComplete: "off",
    required: true,
    multiline: true,
  },
];

const EMPTY: Values = { name: "", email: "", subject: "", message: "" };

/* ------------------------------------------------------------ the mail --- */

/**
 * The only function that knows where a message goes.
 *
 * `encodeURIComponent`, not `URLSearchParams`: the latter encodes a space as
 * "+", and RFC 6068 mailto parameters are percent-encoded, so mail clients hand
 * those plus signs to the composer as literal plus signs. Every space in the
 * message would arrive as a "+". This is the single easiest way to get a mailto
 * composer wrong and it is invisible until someone reads the delivered mail.
 *
 * The body needs no translation: the message, a rule, and the sender's own name
 * and address as a signature. Labelling those lines would mean choosing a
 * language for a reader whose language we know but whose correspondent's we do
 * not, and the shape carries the meaning without a single word.
 */
function composeHref(v: Values): string {
  const body = `${v.message.trim()}\n\n—\n${v.name.trim()}\n${v.email.trim()}`;
  const parts = [`body=${encodeURIComponent(body)}`];
  const subject = v.subject.trim();
  if (subject) parts.unshift(`subject=${encodeURIComponent(subject)}`);
  return `mailto:${CONTACT.email}?${parts.join("&")}`;
}

/**
 * A mailto is a URL, and a URL handed to an operating system's protocol handler
 * is truncated rather than rejected when it gets long. Truncation is precisely
 * the silent loss this whole component exists to avoid, so the length is checked
 * here and refused with an explanation instead of being discovered by Diana as a
 * message that stops mid-sentence.
 *
 * The check is on the *encoded* URL, because that is what the handler actually
 * receives — and the consequence has to be said out loud rather than discovered:
 * percent-encoding costs one character per Latin letter and six per Arabic one
 * («م» is `%D9%85`), so this budget is around 2,900 characters of English
 * against 480 of Arabic. That is unfair, and it is not a decision anyone made —
 * it is the encoding. What can be done about it is done: the ceiling is set as
 * high as a protocol handler can be trusted with rather than at the often-quoted
 * 2,048, the over-length notice appears while a person is still typing rather
 * than after they press the button, and the plain address sitting under the form
 * has no limit at all.
 */
const MAX_HREF = 3000;

/* ---------------------------------------------------------- validation --- */

/* Deliberately permissive. Anything stricter starts rejecting real addresses —
   and the address is checked again, properly, by the mail client that receives
   the handoff. This catches the two mistakes worth catching before a person
   walks away expecting a reply: no @ at all, and no dot in the domain. */
const EMAIL_SHAPE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

type Problems = Partial<Record<FieldName, ProblemKey>>;

function validate(v: Values): Problems {
  const found: Problems = {};
  if (!v.name.trim()) found.name = "nameMissing";
  if (!v.email.trim()) found.email = "emailMissing";
  else if (!EMAIL_SHAPE.test(v.email.trim())) found.email = "emailShape";
  if (!v.message.trim()) found.message = "messageMissing";
  else if (composeHref(v).length > MAX_HREF) found.message = "messageTooLong";
  return found;
}

/* ------------------------------------------------------------ styling --- */

/*
 * A rule under the type and nothing else. No box, no border, no shadow, no
 * rounded corner — an input drawn as a card would be the one framed object on a
 * page whose entire composition is unframed type on an open scene, and it would
 * read as pasted in from a component library.
 *
 * `borderBlockEnd` rather than `borderBottom` so the declaration stays logical
 * with the rest of the site, and set inline rather than through utilities
 * because `border-0 border-b` relies on the emitted order of two same-specificity
 * width utilities to resolve.
 */
const FIELD_STYLE = {
  border: 0,
  borderBlockEnd: "1px solid var(--rule)",
  background: "transparent",
  color: "inherit",
  fontFamily: "inherit",
  fontSize: "var(--text-m)",
  lineHeight: 1.6,
  /*
   * No `text-align` here, deliberately.
   *
   * `text-align: match-parent` reads like the right answer for the email field
   * — it carries dir="ltr" so the address keeps its Latin group order, and
   * `start` therefore resolves against the *field's* direction and pins the
   * value to the left edge of a box that sits on the right of an Arabic column,
   * a full measure away from its own label. But `match-parent` is not
   * implemented in Chromium (`CSS.supports("text-align", "match-parent")` is
   * false), so the declaration is dropped and the bug it was written to prevent
   * is exactly what ships. Measured, not assumed: the value rendered at x=740
   * on an Arabic page whose label sat at x=1382.
   *
   * The working form of the same idea is the `rtl:text-right` utility applied to
   * that one field below: it is keyed on the *document's* direction rather than
   * the element's, so it survives the dir="ltr" that the address needs.
   */
  /*
   * Chrome paints its autofill background from the element's colour scheme, and
   * this form sits on the ink ground. Without this, a visitor whose browser
   * fills in their name and address gets two near-white slabs across a dark
   * page — and, on some builds, ink-on-ink text they cannot read at all.
   */
  colorScheme: "dark",
} as const;

const FIELD_CLASS =
  "mt-2 block w-full pb-2 focus-visible:outline focus-visible:outline-2 " +
  "focus-visible:outline-offset-4 focus-visible:outline-current";

/* ------------------------------------------------------------ component -- */

export function ContactForm() {
  const id = useId();
  const [values, setValues] = useState<Values>(EMPTY);
  const [problems, setProblems] = useState<Problems>({});
  const [handedOff, setHandedOff] = useState(false);
  /*
   * Bumped on every submission and used as the `key` of both live regions.
   * Submitting twice with the same mistake produces identical text, and an
   * unchanged live region is not re-announced — the second press would be
   * silence for a screen reader user. Remounting the node makes it an insertion
   * again, which is announced.
   */
  const [attempt, setAttempt] = useState(0);

  /* Focus goes to the first field that failed, which is the whole difference
     between a form a keyboard user can correct and one they have to hunt. */
  const controls = useRef<Partial<Record<FieldName, HTMLElement | null>>>({});

  /*
   * The over-length problem is shown while typing rather than only on submit.
   * Everything else waits for a submission — telling someone their email is
   * malformed while they are still on the third character of it is nagging —
   * but length is the one failure a person cannot see coming, and finding out
   * about it after writing four paragraphs is too late to be useful.
   */
  const liveTooLong =
    values.message.trim() !== "" && composeHref(values).length > MAX_HREF
      ? ("messageTooLong" as const)
      : undefined;

  const shown = (field: FieldName): ProblemKey | undefined =>
    problems[field] ?? (field === "message" ? liveTooLong : undefined);

  /* Ordered by the fields themselves, so the summary a screen reader hears runs
     down the form in the order the eye would take it. */
  const summary = FIELDS.map((f) => problems[f.name]).filter(
    (p): p is ProblemKey => p !== undefined,
  );

  function change(field: FieldName, value: string): void {
    setValues((v) => ({ ...v, [field]: value }));
    /* Clear only this field's problem. Re-running the whole validation on every
       keystroke would light up fields the visitor has not reached yet, and
       leaving a stale message under a field that has just been fixed is the
       other half of the same annoyance. */
    setProblems((p) => {
      if (!p[field]) return p;
      const next = { ...p };
      delete next[field];
      return next;
    });
    /* They are writing again, so the handoff notice no longer describes the
       state of the page. */
    setHandedOff(false);
  }

  function submit(e: FormEvent<HTMLFormElement>): void {
    /* Always. A `mailto` action attribute on the form itself is the other way
       to do this, and it is worse: it produces a GET-shaped body, mangles line
       breaks, and cannot be validated first. */
    e.preventDefault();
    setAttempt((n) => n + 1);

    const found = validate(values);
    setProblems(found);
    const first = FIELDS.find((f) => found[f.name]);
    if (first) {
      setHandedOff(false);
      controls.current[first.name]?.focus();
      return;
    }

    /* The handoff. This does not navigate the page — the browser passes the URL
       to the registered mail handler and the form stays exactly where it is,
       with everything the visitor typed still in it, which is what makes the
       "your text is still here" line below true rather than hopeful. */
    window.location.href = composeHref(values);
    setHandedOff(true);
  }

  return (
    <form noValidate onSubmit={submit} aria-labelledby={`${id}-heading`}>
      <h2 id={`${id}-heading`} className="meta opacity-40">
        <T en={COPY.heading.en} ar={COPY.heading.ar} />
      </h2>

      <div className="mt-[var(--band-s)]">
        {FIELDS.map((f) => {
          const problem = shown(f.name);
          const fieldId = `${id}-${f.name}`;
          const problemId = `${fieldId}-problem`;
          /* Shared between <input> and <textarea>; the two elements differ only
             in the handful of props applied after the spread. */
          const common = {
            id: fieldId,
            name: f.name,
            value: values[f.name],
            required: f.required,
            "aria-required": f.required,
            "aria-invalid": problem !== undefined,
            "aria-describedby": problem ? problemId : undefined,
            autoComplete: f.autoComplete,
            /* A Latin-locked field still has to hang off the start margin of the
               column it is in, and its own dir="ltr" would otherwise send it to
               the far end on the Arabic page. The variant is keyed on the
               document direction ([dir=rtl] *), not on the element's. */
            className: f.latin ? `${FIELD_CLASS} rtl:text-right` : FIELD_CLASS,
            onChange: (e: ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) =>
              change(f.name, e.target.value),
          };

          return (
            <div key={f.name} className="pb-[var(--band-s)]">
              {/* A real label, always visible. A placeholder standing in for one
                  disappears the moment a person starts typing, which is the
                  moment they most need to know what they are typing into. */}
              <label htmlFor={fieldId} className="meta block opacity-45">
                <T en={f.label.en} ar={f.label.ar} />
                {f.required ? (
                  /* Visual only: `required` and `aria-required` above already
                     carry this to assistive technology, so an asterisk in the
                     accessibility tree would say it a second time. */
                  <span aria-hidden="true"> *</span>
                ) : (
                  <span className="ms-1 opacity-70">
                    <T en={COPY.optional.en} ar={COPY.optional.ar} />
                  </span>
                )}
              </label>

              {f.multiline ? (
                <textarea
                  {...common}
                  rows={6}
                  ref={(el) => {
                    controls.current[f.name] = el;
                  }}
                  style={{ ...FIELD_STYLE, resize: "vertical" }}
                />
              ) : (
                <input
                  {...common}
                  type={f.type}
                  /* An email address is never Arabic, and set inside an RTL line
                     its groups reorder around the @ and the dots. */
                  {...(f.latin ? { dir: "ltr" as const } : {})}
                  ref={(el) => {
                    controls.current[f.name] = el;
                  }}
                  style={FIELD_STYLE}
                />
              )}

              {problem ? (
                /* No `role` here. The summary region below is the announcement;
                   this is the same sentence again, in place, reached through
                   `aria-describedby` when the field takes focus. Marking both
                   as alerts would read every message twice. */
                <p
                  id={problemId}
                  className="mt-2 text-sm"
                  style={{ color: "var(--rust-soft)" }}
                >
                  <T en={PROBLEM[problem].en} ar={PROBLEM[problem].ar} />
                </p>
              ) : null}
            </div>
          );
        })}
      </div>

      {/* The announcement. Visually hidden because every message it contains is
          already on screen beside the field it belongs to — printing the list a
          second time would be a stack of red text above a form that also has red
          text in it. */}
      <div key={`problems-${attempt}`} role="alert" className="sr-only">
        {summary.map((p) => (
          <p key={p}>
            <T en={PROBLEM[p].en} ar={PROBLEM[p].ar} />
          </p>
        ))}
      </div>

      <div className="mt-[var(--band-xs)]">
        <button type="submit" className="bracket-link bracket-flush">
          <T en={COPY.compose.en} ar={COPY.compose.ar} />
        </button>
      </div>

      <p className="mt-[var(--band-xs)] max-w-[52ch] text-sm opacity-55">
        <T en={COPY.howItWorks.en} ar={COPY.howItWorks.ar} />
      </p>

      {handedOff ? (
        /* `status`, not `alert`: nothing has gone wrong, and this should not
           interrupt whatever a screen reader is in the middle of saying. */
        <p
          key={`handoff-${attempt}`}
          role="status"
          className="mt-3 max-w-[52ch] text-sm opacity-80"
        >
          <T en={COPY.handedOff.en} ar={COPY.handedOff.ar} />
        </p>
      ) : null}

      {/* Always visible, not a fallback that appears only after a failure: a
          browser with no registered mail handler does nothing at all when the
          button is pressed, and there is no event to detect that with. The plain
          address is therefore on the page before it is needed. */}
      <p className="mt-3 text-sm opacity-55">
        <T
          en={
            <>
              {COPY.fallbackBefore.en}
              <PlainAddress />
            </>
          }
          ar={
            <>
              {COPY.fallbackBefore.ar}
              <PlainAddress />
            </>
          }
        />
      </p>
    </form>
  );
}

/**
 * The address itself, as an anchor rather than as text to copy by hand. `dir`
 * is forced Latin for the same reason as everywhere else on this page, and the
 * underline is the site's own `.line-link` so it belongs to the page rather
 * than to the form.
 */
function PlainAddress() {
  return (
    <a
      href={`mailto:${CONTACT.email}`}
      dir="ltr"
      className="line-link focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-4 focus-visible:outline-current"
      data-cursor="view"
    >
      {CONTACT.email}
    </a>
  );
}
