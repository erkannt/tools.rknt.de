// The 30-day training program.
//
// 30 days = five 6-day blocks. Days alternate between the two exercises, so each
// exercise gets three sessions per block. Each day is four sets, scaled from a
// top set (the day's largest set) by the day's pattern. The top set rises every
// session, from at least 55% of max reps on the first session to 2-3× max reps
// on the last session of block 4, then tapers in block 5. On top of that, the
// set pattern gets harder within each block (front-loaded is easier than
// back-loaded at the same top set).

export type Exercise = { name: string; max: number };

export type Pattern = "frontRamp" | "frontCliff" | "pyramid" | "backCliff" | "backRamp";

export type PlannedDay = {
  day: number;
  exercise: 0 | 1;
  pattern: Pattern;
  sets: number[];
};

export const DAYS = 30;
export const BLOCK_LENGTH = 6;
/** Sessions per exercise in blocks 1-4, over which the top set builds to the peak. */
const BUILD_SESSIONS = 12;

/** First-session top set, in percent of max reps (rounded up). */
const START_PERCENT = 55;
/** Taper-block top set as a fraction of the peak top set. */
const TAPER_FRACTION = 0.6;

/** Set sizes relative to the top set. */
const WEIGHTS: Record<Pattern, number[]> = {
  frontRamp: [4, 3, 2, 1],
  frontCliff: [4, 2, 2, 2],
  pyramid: [2, 4, 4, 2],
  backCliff: [2, 2, 2, 4],
  backRamp: [1, 2, 3, 4],
};

/** Patterns for an exercise's three sessions in a block, easiest first. */
const RAMP_BLOCK: Pattern[] = ["frontRamp", "pyramid", "backRamp"];
const CLIFF_BLOCK: Pattern[] = ["frontCliff", "pyramid", "backCliff"];
const TAPER_BLOCK: Pattern[] = ["frontRamp", "frontCliff", "pyramid"];

/**
 * Peak top set as a multiple of max reps. People with a low max have more
 * headroom to grow: 3× at max ≤ 5, 2× at max ≥ 15, linear in between.
 */
export function peakMultiplier(max: number): number {
  const t = Math.min(1, Math.max(0, (max - 5) / 10));
  return 3 - t;
}

/**
 * Top set for an exercise's nth session (0-based, 0-14) and max reps. Rises
 * linearly over the first 12 sessions, then holds at the taper level.
 */
export function topSet(session: number, max: number): number {
  const start = Math.ceil((max * START_PERCENT) / 100);
  const peak = peakMultiplier(max) * max;
  const raw =
    session >= BUILD_SESSIONS
      ? TAPER_FRACTION * peak
      : start + ((peak - start) * session) / (BUILD_SESSIONS - 1);
  return Math.max(1, Math.round(raw));
}

export function patternFor(block: number, session: number): Pattern {
  const patterns = block >= 4 ? TAPER_BLOCK : block % 2 === 0 ? RAMP_BLOCK : CLIFF_BLOCK;
  return patterns[session];
}

/** Four sets shaped like the pattern, with `top` as the largest, at least one rep each. */
export function shape(top: number, pattern: Pattern): number[] {
  const weights = WEIGHTS[pattern];
  const heaviest = Math.max(...weights);
  return weights.map((w) => Math.max(1, Math.round((top * w) / heaviest)));
}

/** The plan for a 1-based day, using the exercises' current max reps. */
export function planDay(day: number, exercises: [Exercise, Exercise]): PlannedDay {
  const index = day - 1;
  const exercise = (index % 2) as 0 | 1;
  const block = Math.floor(index / BLOCK_LENGTH);
  const pattern = patternFor(block, Math.floor((index % BLOCK_LENGTH) / 2));
  const sets = shape(topSet(Math.floor(index / 2), exercises[exercise].max), pattern);
  return { day, exercise, pattern, sets };
}
