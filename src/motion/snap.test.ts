import { describe, expect, it } from "vitest";

import { pickSnapTarget } from "./snap";

const vh = 900;

describe("pickSnapTarget", () => {
  const sections = [
    { top: 0, height: 900 },
    { top: 900, height: 900 },
    { top: 1800, height: 1400 },
  ];

  it("snaps to the section covering more than half the viewport", () => {
    expect(pickSnapTarget(sections, 780, vh)).toBe(900);
    expect(pickSnapTarget(sections, 1000, vh)).toBe(900);
  });

  it("returns null when already aligned", () => {
    expect(pickSnapTarget(sections, 900, vh)).toBeNull();
    expect(pickSnapTarget(sections, 901, vh)).toBeNull();
  });

  it("returns null when no section dominates (between short sections)", () => {
    const shorts = [
      { top: 0, height: 400 },
      { top: 400, height: 400 },
    ];
    expect(pickSnapTarget(shorts, 100, vh)).toBeNull();
  });

  it("still snaps inside tall sections' top region", () => {
    expect(pickSnapTarget(sections, 1850, vh)).toBe(1800);
  });
});
