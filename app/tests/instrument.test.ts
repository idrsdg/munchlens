import { describe, expect, it } from "vitest";
import {
  DIAL_SWEEP, arcPath, assignLabelSlots, dialAngle, dialScale, dialTicks, energySplit, leaderPath, polar, scanHit,
  specimenAnchors,
} from "@/lib/instrument";

describe("instrument dial geometry", () => {
  it("maps 0 → start, max → end, half → straight up", () => {
    expect(dialAngle(0, 150)).toBe(-DIAL_SWEEP / 2);
    expect(dialAngle(150, 150)).toBe(DIAL_SWEEP / 2);
    expect(dialAngle(75, 150)).toBeCloseTo(0);
  });

  it("clamps overflow to a small overshoot band", () => {
    expect(dialAngle(1000, 150)).toBeCloseTo(-130 + 1.04 * 260);
    expect(dialAngle(-50, 150)).toBeCloseTo(-130 - 0.02 * 260);
    expect(dialAngle(10, 0)).toBe(-130);
  });

  it("produces ticks with majors on multiples", () => {
    const t = dialTicks(150, 10, 50);
    expect(t).toHaveLength(16);
    expect(t.filter((x) => x.major).map((x) => x.value)).toEqual([0, 50, 100, 150]);
    expect(t[0].angle).toBe(-130);
    expect(t[t.length - 1].angle).toBe(130);
  });

  it("picks readable scales for typical goals", () => {
    expect(dialScale(120)).toEqual({ max: 150, minor: 10, major: 50 });
    expect(dialScale(1900)).toEqual({ max: 2500, minor: 100, major: 500 });
    expect(dialScale(62)).toEqual({ max: 80, minor: 4, major: 20 });
    expect(dialScale(220)).toEqual({ max: 300, minor: 20, major: 100 });
  });

  it("draws arcs from polar points (12 o'clock is up)", () => {
    const [x, y] = polar(50, 50, 10, 0);
    expect([x, y].map((v) => Math.round(v))).toEqual([50, 40]);
    expect(arcPath(50, 50, 10, -130, 130)).toMatch(/^M.* A10 10 0 1 1 /);
  });
});

describe("specimen overlay layout", () => {
  it("uses AI positions when present (pulled in from the edge), spreads the rest", () => {
    const a = specimenAnchors([{ x: 0.02, y: 0.5 }, null, undefined]);
    expect(a[0]).toEqual({ x: 0.08, y: 0.5 });
    for (const p of a.slice(1)) {
      expect(p.x).toBeGreaterThan(0.2);
      expect(p.x).toBeLessThan(0.8);
    }
    expect(specimenAnchors([null])).toEqual([{ x: 0.5, y: 0.5 }]);
  });

  it("sends left-half foods to the left column and balances overflow", () => {
    const slots = assignLabelSlots([{ x: 0.2, y: 0.7 }, { x: 0.3, y: 0.2 }, { x: 0.4, y: 0.5 }, { x: 0.8, y: 0.3 }], 2);
    expect(slots.filter((s) => s.side === "l")).toHaveLength(2);
    expect(slots.filter((s) => s.side === "r")).toHaveLength(2);
    expect(slots[1]).toEqual({ side: "l", row: 0 }); // highest on the left → first row
    expect(slots[3].side).toBe("r");
  });

  it("builds a two-segment leader ending at the label edge", () => {
    expect(leaderPath({ x: 100, y: 100 }, { x: 10, y: 30 }, "l")).toBe("M100.0 100.0 L36.0 30.0 L10.0 30.0");
    expect(leaderPath({ x: 100, y: 100 }, { x: 300, y: 30 }, "r")).toBe("M100.0 100.0 L274.0 30.0 L300.0 30.0");
  });

  it("detects a food just before the sweep reaches it", () => {
    expect(scanHit(0.45, 0.48)).toBe(true);
    expect(scanHit(0.4, 0.48)).toBe(false);
  });

  it("splits energy by kcal per gram", () => {
    const [p, c, f] = energySplit(10, 10, 10);
    expect(p + c + f).toBeCloseTo(1);
    expect(f).toBeCloseTo(9 / 17);
    expect(energySplit(0, 0, 0)).toEqual([0, 0, 0]);
  });
});

describe("cover mapping", () => {
  it("maps image coords through object-fit: cover cropping", async () => {
    const { coverPoint } = await import("@/lib/instrument");
    // 2:1 image in a 1:1 box → scaled to height, sides cropped by 50 px each (box 100).
    expect(coverPoint({ w: 200, h: 100 }, { w: 100, h: 100 }, { x: 0.5, y: 0.5 })).toEqual({ x: 50, y: 50 });
    expect(coverPoint({ w: 200, h: 100 }, { w: 100, h: 100 }, { x: 0.25, y: 0 })).toEqual({ x: 0, y: 0 });
    expect(coverPoint(null, { w: 100, h: 80 }, { x: 0.5, y: 0.5 })).toEqual({ x: 50, y: 40 });
  });
});
