import { readFileSync } from "node:fs";
import { join } from "node:path";
import { describe, expect, it } from "vitest";
import { FIXED_DT, SPRING_SOFT, SPRING_TILE, SPRING_UI, createSpringSystem, type Scheduler } from "@/lib/motion/spring";
import {
  ARRIVE_AT, chainTargets, expandedBox, flightLook, flightPoint, macroKcal, ringSegments, segmentDash,
  springEasing, sumMacros, tileSpots,
} from "@/lib/motion/math";

/** Elle sürülen sahte kare zamanlayıcısı: testler zamanı kendisi ilerletir. */
function fakeScheduler() {
  let cb: ((t: number) => void) | null = null;
  let now = 0;
  const s: Scheduler = { request: (f) => { cb = f; return 1; }, cancel: () => { cb = null; } };
  return {
    scheduler: s,
    frame(ms: number) { now += ms; const f = cb; cb = null; f?.(now); },
    get pending() { return cb != null; },
  };
}

describe("spring", () => {
  it("settles on the target with a small overshoot (UI 170/18)", () => {
    const sys = createSpringSystem({ onFrame: () => {}, scheduler: fakeScheduler().scheduler, reducedMotion: () => false });
    const s = sys.add(0);
    sys.set(s, 1);
    let max = 0;
    for (let i = 0; i < 240; i++) { sys.advance(FIXED_DT); max = Math.max(max, s.x); }
    expect(s.x).toBe(1);
    expect(max).toBeGreaterThan(1.02);
    expect(max).toBeLessThan(1.08);
  });

  it("is frame-rate independent (60 Hz and 120 Hz follow the same path)", () => {
    const a = createSpringSystem({ onFrame: () => {}, reducedMotion: () => false });
    const b = createSpringSystem({ onFrame: () => {}, reducedMotion: () => false });
    const sa = a.add(0, SPRING_SOFT), sb = b.add(0, SPRING_SOFT);
    a.set(sa, 1); b.set(sb, 1);
    a.stop(); b.stop();
    for (let i = 0; i < 30; i++) { a.advance(1 / 60); b.advance(1 / 120); b.advance(1 / 120); }
    expect(sa.x).toBeCloseTo(sb.x, 10);
  });

  it("keeps velocity when interrupted mid-flight (no jump)", () => {
    const sys = createSpringSystem({ onFrame: () => {}, reducedMotion: () => false });
    const s = sys.add(0);
    sys.set(s, 1);
    sys.stop();
    for (let i = 0; i < 12; i++) sys.advance(FIXED_DT);
    const x = s.x, v = s.v;
    expect(v).toBeGreaterThan(0);
    sys.set(s, 0);
    sys.stop();
    expect(s.x).toBe(x);
    expect(s.v).toBe(v);
    sys.advance(FIXED_DT);
    expect(s.x).toBeGreaterThan(x); // still moving forward for a moment, then turns
  });

  it("settles instantly with reduced motion", () => {
    const sys = createSpringSystem({ onFrame: () => {}, reducedMotion: () => true, scheduler: fakeScheduler().scheduler });
    const s = sys.add(0);
    sys.set(s, 5);
    expect(s.x).toBe(5);
    expect(s.v).toBe(0);
  });

  it("stops the frame loop once settled", () => {
    const fs = fakeScheduler();
    let frames = 0;
    const sys = createSpringSystem({ onFrame: () => { frames++; }, scheduler: fs.scheduler, reducedMotion: () => false });
    const s = sys.add(0, SPRING_TILE);
    sys.set(s, 1);
    for (let i = 0; i < 400 && fs.pending; i++) fs.frame(16.7);
    expect(fs.pending).toBe(false);
    expect(s.x).toBe(1);
    expect(frames).toBeGreaterThan(20);
  });
});

describe("macro ring maths", () => {
  it("converts grams to kcal with Atwater factors", () => {
    expect(macroKcal({ protein: 10, carbs: 20, fat: 5 })).toEqual({ protein: 40, carbs: 80, fat: 45 });
    expect(macroKcal({ protein: -3, carbs: Number.NaN, fat: 1 })).toEqual({ protein: 0, carbs: 0, fat: 9 });
  });

  it("sums macros of several foods", () => {
    expect(sumMacros([{ protein: 1, carbs: 2, fat: 3 }, { protein: 4, carbs: 5, fat: 6 }])).toEqual({ protein: 5, carbs: 7, fat: 9 });
  });

  it("lays segments head to tail and fills the ring when everything has arrived", () => {
    const segs = ringSegments([100, 200, 100], 400, 0);
    expect(segs).toEqual([{ start: 0, length: 0.25 }, { start: 0.25, length: 0.5 }, { start: 0.75, length: 0.25 }]);
    const sum = segs.reduce((a, s) => a + s.length, 0);
    expect(sum).toBeCloseTo(1, 6);
  });

  it("leaves the ring partly empty while foods are still flying", () => {
    const segs = ringSegments([50, 50, 0], 400, 0.01);
    expect(segs[0].start).toBeCloseTo(0.01, 6);
    expect(segs[0].length).toBeCloseTo(0.105, 6);
    expect(segs[1].start).toBeCloseTo(0.135, 6);
    expect(segs[2].length).toBe(0); // empty macro draws nothing (no stray round cap)
  });

  it("never overflows when values exceed capacity", () => {
    const segs = ringSegments([300, 300, 300], 100, 0);
    const end = segs[2].start + segs[2].length;
    expect(end).toBeLessThanOrEqual(1);
  });

  it("drops segments narrower than their gap", () => {
    expect(ringSegments([1, 999], 1000, 0.01)[0].length).toBe(0);
  });

  it("builds an SVG dash for pathLength=100", () => {
    expect(segmentDash({ start: 0.25, length: 0.5 })).toEqual(["50 100", "-25"]);
  });
});

describe("food tiles", () => {
  const stage = { width: 360, height: 220 };
  const tile = { width: 132, height: 38 };
  const avoid = { left: 230, top: 96, width: 118, height: 112 };

  it("places every tile inside the photo and left of the ring puck", () => {
    for (const n of [1, 2, 3, 5, 8]) {
      const spots = tileSpots(n, stage, tile, avoid);
      expect(spots).toHaveLength(n);
      for (const p of spots) {
        expect(p.x).toBeGreaterThanOrEqual(0);
        expect(p.y).toBeGreaterThanOrEqual(0);
        expect(p.x + tile.width).toBeLessThanOrEqual(avoid.left);
        expect(p.y + tile.height).toBeLessThanOrEqual(stage.height);
      }
    }
  });

  it("stacks tiles top to bottom", () => {
    const spots = tileSpots(4, stage, tile, avoid);
    for (let i = 1; i < spots.length; i++) expect(spots[i].y).toBeGreaterThan(spots[i - 1].y);
  });

  it("flies on an arc that starts and ends at the right points", () => {
    const from = { x: 20, y: 100 }, to = { x: 300, y: 160 };
    expect(flightPoint(from, to, 0)).toEqual(from);
    expect(flightPoint(from, to, 1)).toEqual(to);
    expect(flightPoint(from, to, 0.5).y).toBeLessThan(from.y); // lifts above the start first
  });

  it("shrinks and fades into the ring near the end of the flight", () => {
    expect(flightLook(0)).toEqual({ scale: 1, opacity: 1 });
    expect(flightLook(0.5).opacity).toBe(1);
    expect(flightLook(1)).toEqual({ scale: 0.32, opacity: 0 });
    expect(flightLook(ARRIVE_AT).opacity).toBeLessThan(0.5);
  });
});

describe("open-in-place card and chains", () => {
  it("grows over its slot and stays inside the container", () => {
    const container = { left: 0, top: 0, width: 400, height: 300 };
    const slot = { left: 210, top: 0, width: 190, height: 56 };
    const box = expandedBox(slot, container, 300, 180);
    expect(slot.left + box.left + box.width).toBeLessThanOrEqual(400);
    expect(box.top).toBe(0);
    expect(box.height).toBe(180);
  });

  it("moves up when it would overflow the bottom but fits above", () => {
    const container = { left: 0, top: 0, width: 400, height: 200 };
    const slot = { left: 0, top: 150, width: 190, height: 50 };
    const box = expandedBox(slot, container, 190, 160);
    expect(slot.top + box.top).toBe(40);
  });

  it("opens followers one after another and closes them together", () => {
    expect(chainTargets(0.6, [0, 0, 0], true)).toEqual([1, 0, 0]);
    expect(chainTargets(1, [0.3, 0, 0], true)).toEqual([1, 0, 0]);
    expect(chainTargets(1, [0.7, 0.2, 0], true)).toEqual([1, 1, 0]);
    expect(chainTargets(1, [1, 1, 1], false)).toEqual([0, 0, 0]);
  });
});

describe("CSS spring easing", () => {
  it("starts at 0, ends at 1 and keeps the spring's overshoot", () => {
    const { easing, durationMs } = springEasing(SPRING_UI);
    const stops = easing.slice(7, -1).split(", ").map((s) => s.split(" "));
    const pts = stops.map(([v]) => Number(v));
    const pcts = stops.slice(1, -1).map(([, p]) => parseFloat(p));
    for (let i = 1; i < pcts.length; i++) expect(pcts[i]).toBeGreaterThanOrEqual(pcts[i - 1]);
    expect(pts[0]).toBe(0);
    expect(pts[pts.length - 1]).toBe(1);
    expect(Math.max(...pts)).toBeGreaterThan(1.02);
    expect(durationMs).toBeGreaterThan(400);
    expect(durationMs).toBeLessThan(1500);
  });

  it("matches the curves written into globals.css", () => {
    const css = readFileSync(join(__dirname, "..", "app", "globals.css"), "utf8");
    const ui = springEasing(SPRING_UI);
    const soft = springEasing(SPRING_SOFT);
    expect(css).toContain(`--spring-ui: ${ui.easing};`);
    expect(css).toContain(`--spring-ui-ms: ${ui.durationMs}ms;`);
    expect(css).toContain(`--spring-soft: ${soft.easing};`);
    expect(css).toContain(`--spring-soft-ms: ${soft.durationMs}ms;`);
  });
});
