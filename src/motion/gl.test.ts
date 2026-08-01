import { describe, expect, it } from "vitest";

import { hexToRgb } from "./gl";
import { FLUID_TUNING, FLUID_TUNING_FLOW } from "./fluid";

describe("hexToRgb", () => {
  it("parses six-digit hex", () => {
    expect(hexToRgb("#ffffff")).toEqual([1, 1, 1]);
    expect(hexToRgb("#000000")).toEqual([0, 0, 0]);
  });

  it("parses the site's own tokens", () => {
    const [r, g, b] = hexToRgb("#1a1614");
    expect(r).toBeCloseTo(26 / 255, 5);
    expect(g).toBeCloseTo(22 / 255, 5);
    expect(b).toBeCloseTo(20 / 255, 5);
  });

  it("expands shorthand and tolerates a missing hash", () => {
    expect(hexToRgb("f00")).toEqual([1, 0, 0]);
    expect(hexToRgb("aa9a7a")).toEqual(hexToRgb("#aa9a7a"));
  });

  it("returns black rather than NaN for junk — a NaN uniform kills the pass", () => {
    expect(hexToRgb("not-a-colour")).toEqual([0, 0, 0]);
    expect(hexToRgb("")).toEqual([0, 0, 0]);
  });
});

describe("fluid tuning tiers", () => {
  it("the low-power tier is a flow map: no pressure projection", () => {
    expect(FLUID_TUNING_FLOW.pressureIterations).toBe(0);
    expect(FLUID_TUNING.pressureIterations).toBeGreaterThan(0);
  });

  it("the low-power tier is cheaper on every axis it claims to be", () => {
    expect(FLUID_TUNING_FLOW.simResolution).toBeLessThan(FLUID_TUNING.simResolution);
    expect(FLUID_TUNING_FLOW.displacementResolution).toBeLessThan(
      FLUID_TUNING.displacementResolution,
    );
  });

  it("keeps dissipation positive so the field always settles", () => {
    for (const t of [FLUID_TUNING, FLUID_TUNING_FLOW]) {
      expect(t.velocityDissipation).toBeGreaterThan(0);
      expect(t.displacementDissipation).toBeGreaterThan(0);
      // A trail that outlives the velocity that drew it is the momentum the
      // brief asks for; the reverse would snap back.
      expect(t.displacementDissipation).toBeGreaterThan(t.velocityDissipation);
    }
  });
});
