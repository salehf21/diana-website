/**
 * Display caps (DESIGN_REVISIONS §2): asset sharpness is a code rule, not a
 * taste call. On 2× DPR displays an 843px export is only sharp ≤ ~420 CSS px.
 */

export type Placement = "hero" | "editorial";

/** Max CSS width an asset may occupy for a placement. */
export function maxDisplayCss(intrinsicWidth: number, placement: Placement = "editorial"): number {
  return Math.floor(intrinsicWidth / (placement === "hero" ? 2 : 1.5));
}

/** True when a slot violates the cap (dev assertion + unit tests). */
export function violatesCap(
  intrinsicWidth: number,
  slotCssWidth: number,
  placement: Placement = "editorial",
): boolean {
  return slotCssWidth > maxDisplayCss(intrinsicWidth, placement);
}

/** Dev-only DOM audit: logs any rendered [data-asset-width] exceeding its cap. */
export function auditDisplayCaps(): void {
  if (process.env.NODE_ENV === "production") return;
  for (const el of document.querySelectorAll<HTMLElement>("[data-asset-width]")) {
    const intrinsic = Number(el.dataset.assetWidth);
    const placement = (el.dataset.assetPlacement as Placement) ?? "editorial";
    if (!intrinsic) continue;
    const rendered = el.getBoundingClientRect().width;
    if (violatesCap(intrinsic, rendered, placement)) {
      console.warn(
        `[display-cap] ${el.dataset.assetKey ?? el.tagName} rendered at ${Math.round(rendered)}px ` +
          `but intrinsic ${intrinsic}px caps ${placement} display at ${maxDisplayCss(intrinsic, placement)}px`,
      );
    }
  }
}
