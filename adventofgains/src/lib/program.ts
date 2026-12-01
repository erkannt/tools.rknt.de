// The 30-day training program.
//
// Days alternate between the two exercises, so each exercise gets 15 sessions,
// laid out in SCHEDULE. Each day is four sets, scaled from a top set (the
// day's largest set) by the day's pattern. The top set climbs from at least 55%
// of max reps on the first session to 1.5-2× max reps on the peak (days 25/26),
// then tapers over days 27-30. Every sixth day per exercise is a deload at
// reduced intensity. On top of that, the set pattern gets harder over each
// stretch between deloads (front-loaded is easier than back-loaded at the same
// top set).

export type Exercise = { name: string; max: number };

export type Pattern = "frontRamp" | "frontCliff" | "pyramid" | "backCliff" | "backRamp";

export type PlannedDay = {
  day: number;
  exercise: 0 | 1;
  pattern: Pattern;
  sets: number[];
};

export const DAYS = 30;

/** First-session top set, in percent of max reps (rounded up). */
const START_PERCENT = 55;
/** Deload top set as a fraction of where the climb would otherwise be. */
const DELOAD_FRACTION = 0.7;
/** Taper top set as a fraction of the peak top set. */
const TAPER_FRACTION = 0.6;

type Kind = "build" | "deload" | "peak" | "taper";

/** Each exercise's sessions, in order. Session n is day 2n+1 or 2n+2. */
export const SCHEDULE: { kind: Kind; pattern: Pattern }[] = [
  { kind: "build", pattern: "frontRamp" }, // days 1/2
  { kind: "build", pattern: "pyramid" },
  { kind: "build", pattern: "backRamp" },
  { kind: "deload", pattern: "frontCliff" }, // days 7/8
  { kind: "build", pattern: "pyramid" },
  { kind: "build", pattern: "backCliff" },
  { kind: "deload", pattern: "frontRamp" }, // days 13/14
  { kind: "build", pattern: "pyramid" },
  { kind: "build", pattern: "backRamp" },
  { kind: "deload", pattern: "frontCliff" }, // days 19/20
  { kind: "build", pattern: "pyramid" },
  { kind: "build", pattern: "backCliff" },
  { kind: "peak", pattern: "backRamp" }, // days 25/26
  { kind: "taper", pattern: "frontCliff" },
  { kind: "taper", pattern: "frontRamp" }, // days 29/30
];

const PEAK_SESSION = SCHEDULE.findIndex((s) => s.kind === "peak");

/**
 * Set proportions. Ramps and cliffs all sum to 10 with a heaviest weight of 4,
 * so their day totals 2.5× the top set.
 */
const WEIGHTS: Record<Pattern, number[]> = {
  frontRamp: [4, 3, 2, 1],
  frontCliff: [4, 2, 2, 2],
  pyramid: [2, 4, 4, 2],
  backCliff: [2, 2, 2, 4],
  backRamp: [1, 2, 3, 4],
};

/**
 * Peak top set as a multiple of max reps. People with a low max have more
 * headroom to grow: 2× at max ≤ 5, 1.5× at max ≥ 15, linear in between.
 */
export function peakMultiplier(max: number): number {
  const t = Math.min(1, Math.max(0, (max - 5) / 10));
  return 2 - t / 2;
}

/**
 * Top set for an exercise's nth session (0-based, 0-14) and max reps. Climbs
 * linearly to the peak session; deloads drop below that line and the climb
 * carries on after them. Taper sessions hold at a fraction of the peak.
 */
export function topSet(session: number, max: number): number {
  const start = Math.ceil((max * START_PERCENT) / 100);
  const peak = peakMultiplier(max) * max;
  const climb = start + ((peak - start) * session) / PEAK_SESSION;
  const raw = {
    build: climb,
    peak: climb,
    deload: DELOAD_FRACTION * climb,
    taper: TAPER_FRACTION * peak,
  }[SCHEDULE[session].kind];
  return Math.max(1, Math.round(raw));
}

/** Day total as a multiple of the top set, shared by every pattern. */
const TOTAL_PER_TOP = 2.5;

/**
 * Four sets shaped like the pattern, at least one rep each. Ramps and cliffs
 * have `top` as their largest set. Every pattern is scaled to the same day
 * total (2.5× `top`), so a pyramid, with two heavy sets, peaks lower.
 */
export function shape(top: number, pattern: Pattern): number[] {
  const weights = WEIGHTS[pattern];
  const weightSum = weights.reduce((a, b) => a + b, 0);
  const scale = (TOTAL_PER_TOP * top) / weightSum;
  return weights.map((w) => Math.max(1, Math.round(w * scale)));
}

/** The plan for a 1-based day, using the exercises' current max reps. */
export function planDay(day: number, exercises: [Exercise, Exercise]): PlannedDay {
  const index = day - 1;
  const exercise = (index % 2) as 0 | 1;
  const session = Math.floor(index / 2);
  const { pattern } = SCHEDULE[session];
  const sets = shape(topSet(session, exercises[exercise].max), pattern);
  return { day, exercise, pattern, sets };
}
