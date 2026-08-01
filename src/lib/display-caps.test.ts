import { describe, expect, it } from "vitest";

import { maxDisplayCss, violatesCap } from "./display-caps";

describe("display caps (DESIGN_REVISIONS §2)", () => {
  it("caps editorial placements at intrinsic/1.5", () => {
    expect(maxDisplayCss(843)).toBe(562);
    expect(maxDisplayCss(596)).toBe(397);
  });

  it("caps hero placements at intrinsic/2", () => {
    expect(maxDisplayCss(5184, "hero")).toBe(2592);
    expect(maxDisplayCss(3000, "hero")).toBe(1500);
  });

  it("flags the exact review scenarios: 596px page in a large plate", () => {
    expect(violatesCap(596, 900)).toBe(true);
    expect(violatesCap(596, 380)).toBe(false);
  });

  it("allows DSLR files full-bleed on common viewports", () => {
    expect(violatesCap(5184, 1920, "hero")).toBe(false);
    expect(violatesCap(3000, 1440, "hero")).toBe(false);
  });
});
