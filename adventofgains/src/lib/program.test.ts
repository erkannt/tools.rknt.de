import { describe, expect, it } from "vitest";
import {
  DAYS,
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
  it("is 3× at or below max 5 and 2× at or above max 15", () => {
    expect(peakMultiplier(1)).toBe(3);
    expect(peakMultiplier(5)).toBe(3);
    expect(peakMultiplier(15)).toBe(2);
    expect(peakMultiplier(40)).toBe(2);
  });

  it("interpolates linearly in between", () => {
    expect(peakMultiplier(10)).toBe(2.5);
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

  it("peaks on the last session of block 4 at 2-3× max", () => {
    expect(topSet(11, 5)).toBe(15);
    expect(topSet(11, 10)).toBe(25);
    expect(topSet(11, 20)).toBe(40);
  });

  it("increases every session over the first four blocks", () => {
    for (const max of [5, 10, 15, 20, 30]) {
      const tops = sessions.slice(0, 12).map((s) => topSet(s, max));
      for (let s = 1; s < 12; s++) expect(tops[s]).toBeGreaterThan(tops[s - 1]);
    }
  });

  it("never decreases while building, even for a very low max", () => {
    for (const max of [1, 2, 3, 4]) {
      const tops = sessions.slice(0, 12).map((s) => topSet(s, max));
      for (let s = 1; s < 12; s++) expect(tops[s]).toBeGreaterThanOrEqual(tops[s - 1]);
    }
  });

  it("tapers in the fifth block", () => {
    for (const max of [1, 5, 10, 15, 30]) {
      for (const s of [12, 13, 14]) expect(topSet(s, max)).toBeLessThan(topSet(11, max));
    }
  });
});

describe("shape", () => {
  it("scales the pattern from the top set", () => {
    expect(shape(4, "frontRamp")).toEqual([4, 3, 2, 1]);
    expect(shape(4, "backRamp")).toEqual([1, 2, 3, 4]);
    expect(shape(4, "backCliff")).toEqual([2, 2, 2, 4]);
    expect(shape(4, "frontCliff")).toEqual([4, 2, 2, 2]);
    expect(shape(4, "pyramid")).toEqual([2, 4, 4, 2]);
  });

  it("keeps the top set as the largest and the pattern's shape", () => {
    const nonIncreasing = (xs: number[]) => xs.every((x, i) => i === 0 || x <= xs[i - 1]);
    for (let top = 1; top <= 100; top++) {
      expect(nonIncreasing(shape(top, "frontRamp"))).toBe(true);
      expect(nonIncreasing(shape(top, "frontCliff"))).toBe(true);
      expect(nonIncreasing(shape(top, "backRamp").reverse())).toBe(true);
      expect(nonIncreasing(shape(top, "backCliff").reverse())).toBe(true);
      for (const pattern of PATTERNS) expect(Math.max(...shape(top, pattern))).toBe(top);
    }
  });

  it("keeps the flat part of cliffs and the top of pyramids equal", () => {
    for (let top = 1; top <= 100; top++) {
      expect(new Set(shape(top, "frontCliff").slice(1)).size).toBe(1);
      expect(new Set(shape(top, "backCliff").slice(0, 3)).size).toBe(1);
      const [a, b, c, d] = shape(top, "pyramid");
      expect([b, c]).toEqual([top, top]);
      expect(a).toBe(d);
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
