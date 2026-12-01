import { describe, expect, it } from "vitest";
import {
  DAYS,
  SCHEDULE,
  shape,
  topSet,
  peakMultiplier,
  planDay,
  type Exercise,
  type Pattern,
} from "./program";

const PATTERNS: Pattern[] = ["frontRamp", "frontCliff", "pyramid", "backCliff", "backRamp"];
const sum = (xs: number[]) => xs.reduce((a, b) => a + b, 0);

describe("peakMultiplier", () => {
  it("is 2× at or below max 5 and 1.5× at or above max 15", () => {
    expect(peakMultiplier(1)).toBe(2);
    expect(peakMultiplier(5)).toBe(2);
    expect(peakMultiplier(15)).toBe(1.5);
    expect(peakMultiplier(40)).toBe(1.5);
  });

  it("interpolates linearly in between", () => {
    expect(peakMultiplier(10)).toBe(1.75);
  });
});

describe("topSet", () => {
  const sessions = Array.from({ length: 15 }, (_, i) => i);

  it("starts at at least 55% of max", () => {
    expect(topSet(0, 11)).toBe(7);
    expect(topSet(0, 20)).toBe(11);
    for (let max = 1; max <= 100; max++) {
      expect(topSet(0, max) * 100).toBeGreaterThanOrEqual(55 * max);
    }
  });

  const kinds = (kind: string) => sessions.filter((s) => SCHEDULE[s].kind === kind);
  const peakSession = kinds("peak")[0];

  it("has 15 sessions per exercise with the peak on days 25/26", () => {
    expect(SCHEDULE).toHaveLength(DAYS / 2);
    expect(kinds("peak")).toEqual([12]);
  });

  it("peaks at 1.5-2× max", () => {
    expect(topSet(peakSession, 5)).toBe(10);
    expect(topSet(peakSession, 10)).toBe(18);
    expect(topSet(peakSession, 20)).toBe(30);
  });

  it("is the highest top set of the program at the peak", () => {
    for (const max of [1, 5, 10, 15, 30]) {
      for (const s of sessions) expect(topSet(s, max)).toBeLessThanOrEqual(topSet(peakSession, max));
    }
  });

  it("increases every build session, skipping over deloads", () => {
    for (const max of [10, 15, 20, 30]) {
      const tops = [...kinds("build"), peakSession].map((s) => topSet(s, max));
      for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThan(tops[i - 1]);
    }
  });

  it("never decreases between build sessions, even for a very low max", () => {
    for (const max of [1, 2, 3, 4, 5, 7]) {
      const tops = [...kinds("build"), peakSession].map((s) => topSet(s, max));
      for (let i = 1; i < tops.length; i++) expect(tops[i]).toBeGreaterThanOrEqual(tops[i - 1]);
    }
  });

  it("drops below the previous session on deloads", () => {
    expect(kinds("deload")).toEqual([3, 6, 9]);
    for (const max of [5, 10, 15, 20, 30]) {
      for (const s of kinds("deload")) expect(topSet(s, max)).toBeLessThan(topSet(s - 1, max));
    }
  });

  it("tapers after the peak", () => {
    for (const max of [5, 10, 15, 30]) {
      for (const s of kinds("taper")) {
        expect(s).toBeGreaterThan(peakSession);
        expect(topSet(s, max)).toBeLessThan(topSet(peakSession, max));
      }
    }
  });
});

describe("shape", () => {
  it("scales the pattern from the top set", () => {
    expect(shape(4, "frontRamp")).toEqual([4, 3, 2, 1]);
    expect(shape(4, "backRamp")).toEqual([1, 2, 3, 4]);
    expect(shape(4, "backCliff")).toEqual([2, 2, 2, 4]);
    expect(shape(4, "frontCliff")).toEqual([4, 2, 2, 2]);
    expect(shape(12, "pyramid")).toEqual([5, 10, 10, 5]);
  });

  it("gives pyramids the same day total as the other patterns", () => {
    for (let top = 1; top <= 100; top++) {
      const ramp = sum(shape(top, "frontRamp"));
      expect(Math.abs(sum(shape(top, "pyramid")) - ramp)).toBeLessThanOrEqual(2);
    }
  });

  it("keeps the top set as the largest for ramps and cliffs, and the pattern's shape", () => {
    const nonIncreasing = (xs: number[]) => xs.every((x, i) => i === 0 || x <= xs[i - 1]);
    for (let top = 1; top <= 100; top++) {
      expect(nonIncreasing(shape(top, "frontRamp"))).toBe(true);
      expect(nonIncreasing(shape(top, "frontCliff"))).toBe(true);
      expect(nonIncreasing(shape(top, "backRamp").reverse())).toBe(true);
      expect(nonIncreasing(shape(top, "backCliff").reverse())).toBe(true);
      for (const pattern of PATTERNS.filter((p) => p !== "pyramid")) {
        expect(Math.max(...shape(top, pattern))).toBe(top);
      }
    }
  });

  it("keeps the flat part of cliffs and the top of pyramids equal", () => {
    for (let top = 1; top <= 100; top++) {
      expect(new Set(shape(top, "frontCliff").slice(1)).size).toBe(1);
      expect(new Set(shape(top, "backCliff").slice(0, 3)).size).toBe(1);
      const [a, b, c, d] = shape(top, "pyramid");
      expect(b).toBe(c);
      expect(a).toBe(d);
      expect(b).toBeGreaterThanOrEqual(a);
      expect(b).toBeLessThanOrEqual(top);
    }
  });

  it("gives every set at least one rep", () => {
    for (const pattern of PATTERNS) expect(Math.min(...shape(1, pattern))).toBe(1);
  });
});

describe("planDay", () => {
  const exercises: [Exercise, Exercise] = [
    { name: "a", max: 20 },
    { name: "b", max: 6 },
  ];

  it("alternates exercises day by day", () => {
    expect(planDay(1, exercises).exercise).toBe(0);
    expect(planDay(2, exercises).exercise).toBe(1);
    expect(planDay(30, exercises).exercise).toBe(1);
  });

  it("starts with a top set of at least 55% of max", () => {
    expect(planDay(1, [{ name: "a", max: 11 }, exercises[1]]).sets).toEqual([7, 5, 4, 2]);
  });

  it("gives four sets every day", () => {
    for (let day = 1; day <= DAYS; day++) expect(planDay(day, exercises).sets).toHaveLength(4);
  });

  it("uses the current max, so adjusting max changes the plan", () => {
    const before = planDay(19, exercises).sets;
    const after = planDay(19, [{ name: "a", max: 25 }, exercises[1]]).sets;
    expect(sum(after)).toBeGreaterThan(sum(before));
  });
});
