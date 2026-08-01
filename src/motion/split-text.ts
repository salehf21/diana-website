/**
 * In-house SplitText equivalent (no paid/Club dependency — see prompt audit
 * conflict resolution and amendment 17). Supports the two reveal vocabularies
 * the reference uses: masked CHAR reveals for display headings and masked
 * LINE reveals for paragraphs. GSAP tweens the returned `targets` (yPercent
 * 110 → 0 inside overflow-hidden masks).
 *
 * Accessibility contract (amendment 17, revised after independent review):
 * - the original text stays in the DOM as a visually-hidden sibling span
 *   (`data-split-sr`) that screen readers keep reading — author `aria-label`
 *   naming is unsupported/prohibited on `<p>` and generic elements, so it
 *   must never be the only accessible copy of the text;
 * - all generated animation spans live inside one `aria-hidden` wrapper;
 * - `revert()` restores the exact original text content.
 *
 * Only plain-text elements are supported (our editorial copy) — nested
 * markup would be flattened, so callers must not mark such elements.
 * Line splitting measures wrapped positions, so call only after
 * `document.fonts.ready` and re-split on layout-changing resizes.
 *
 * Two rules the bilingual build depends on (see `splitUnits`):
 *  - a bilingual element is never split as one unit; each language branch is
 *    split separately, or the two languages are flattened into one string
 *  - Arabic is never split into characters. It is a connected script: one
 *    span per letter destroys the joining forms and, laid out inline, the
 *    visual order as well. Arabic falls back to line splitting.
 */

export interface SplitResult {
  /** Inner spans to tween (one per char or per line). */
  targets: HTMLElement[];
  /** Restore the original DOM exactly. Safe to call twice. */
  revert(): void;
}

function makeMask(): HTMLSpanElement {
  const mask = document.createElement("span");
  mask.style.display = "inline-block";
  mask.style.overflow = "hidden";
  mask.style.verticalAlign = "top";
  return mask;
}

function makeInner(text: string): HTMLSpanElement {
  const inner = document.createElement("span");
  inner.style.display = "inline-block";
  inner.style.willChange = "transform";
  inner.textContent = text;
  return inner;
}

/**
 * Visually-hidden clone of the original text (standard sr-only recipe,
 * inlined — this module owns no stylesheet). Absolute positioning keeps it
 * out of the line-measurement flow that `splitLines` depends on.
 */
function makeSrClone(text: string): HTMLSpanElement {
  const sr = document.createElement("span");
  sr.setAttribute("data-split-sr", "");
  sr.style.position = "absolute";
  sr.style.width = "1px";
  sr.style.height = "1px";
  sr.style.margin = "-1px";
  sr.style.padding = "0";
  sr.style.border = "0";
  sr.style.overflow = "hidden";
  sr.style.clipPath = "inset(50%)";
  sr.style.whiteSpace = "nowrap";
  sr.textContent = text;
  return sr;
}

function beginSplit(el: HTMLElement): { original: string; wrapper: HTMLSpanElement } {
  const original = el.textContent ?? "";
  el.textContent = "";
  // Inside an aria-hidden subtree (e.g. the flavor titles, whose accessible
  // name is a React-owned sr-only sibling) a clone would be invisible to AT
  // anyway — add it only where it actually carries the accessible text.
  if (!el.closest("[aria-hidden='true']")) el.appendChild(makeSrClone(original));
  const wrapper = document.createElement("span");
  wrapper.setAttribute("aria-hidden", "true");
  el.appendChild(wrapper);
  return { original, wrapper };
}

function makeRevert(el: HTMLElement, original: string): () => void {
  let reverted = false;
  return () => {
    if (reverted) return;
    reverted = true;
    el.textContent = original;
  };
}

/** Does this element render Arabic? Characters must not be split if so. */
export function isArabic(el: HTMLElement): boolean {
  return Boolean(el.closest('[lang="ar"]')) || /[\u0600-\u06FF]/.test(el.textContent ?? "");
}

/**
 * The elements a reveal should actually split. A bilingual element holds both
 * languages as sibling branches; splitting the parent flattens them into one
 * run of text, which is how "Design" and "تصميم" ended up rendered as one
 * reversed string. Split the branches instead.
 */
export function splitUnits(el: HTMLElement): HTMLElement[] {
  const branches = el.querySelectorAll<HTMLElement>(":scope > [data-lang], :scope [data-lang]");
  return branches.length > 0 ? Array.from(branches) : [el];
}

/** Split into per-character masked spans (word-grouped so wrapping is sane). */
export function splitChars(el: HTMLElement): SplitResult {
  // Arabic letters join; one span per letter breaks the shaping outright.
  if (isArabic(el)) return splitLines(el);
  const { original, wrapper } = beginSplit(el);
  const targets: HTMLElement[] = [];

  const words = original.split(/(\s+)/);
  for (const word of words) {
    if (word.length === 0) continue;
    if (/^\s+$/.test(word)) {
      wrapper.appendChild(document.createTextNode(" "));
      continue;
    }
    // Keep each word unbreakable so char spans never wrap mid-word.
    const wordSpan = document.createElement("span");
    wordSpan.style.display = "inline-block";
    wordSpan.style.whiteSpace = "nowrap";
    for (const char of Array.from(word)) {
      const mask = makeMask();
      const inner = makeInner(char);
      mask.appendChild(inner);
      wordSpan.appendChild(mask);
      targets.push(inner);
    }
    wrapper.appendChild(wordSpan);
  }

  return { targets, revert: makeRevert(el, original) };
}

/**
 * Split into masked line blocks. Words are laid out first, wrapped lines are
 * detected by `offsetTop`, then rebuilt as one mask per visual line.
 */
export function splitLines(el: HTMLElement): SplitResult {
  const { original, wrapper } = beginSplit(el);

  // Pass 1: measurable word spans.
  const wordSpans: HTMLSpanElement[] = [];
  for (const word of original.split(/\s+/)) {
    if (word.length === 0) continue;
    const span = document.createElement("span");
    span.style.display = "inline-block";
    span.textContent = word;
    wrapper.appendChild(span);
    wrapper.appendChild(document.createTextNode(" "));
    wordSpans.push(span);
  }

  // Group by rendered row.
  const lines: string[][] = [];
  let lastTop: number | null = null;
  for (const span of wordSpans) {
    const top = span.offsetTop;
    if (lastTop === null || Math.abs(top - lastTop) > 1) {
      lines.push([]);
      lastTop = top;
    }
    lines[lines.length - 1].push(span.textContent ?? "");
  }

  // Pass 2: rebuild as masked line blocks.
  wrapper.textContent = "";
  const targets: HTMLElement[] = [];
  for (const line of lines) {
    const mask = makeMask();
    mask.style.display = "block";
    const inner = makeInner(line.join(" "));
    inner.style.display = "block";
    mask.appendChild(inner);
    wrapper.appendChild(mask);
    targets.push(inner);
  }

  return { targets, revert: makeRevert(el, original) };
}
