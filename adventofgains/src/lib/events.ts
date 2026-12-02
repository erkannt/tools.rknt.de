// Event types and projections.
//
// Shared events live in a Yjs doc synced with everyone who has the advent link,
// including each participant's exercises and max reps, so they can pick
// themselves on a new device and carry on. Local events stay in this browser:
// they only record which participant this device is.

import { DAYS, type Exercise } from "./program";

export type SharedEvent =
  | { type: "AdventCreated"; id: string; at: number; name: string }
  | { type: "ParticipantJoined"; id: string; at: number; participantId: string; name: string }
  | {
      type: "DayCompleted";
      id: string;
      at: number;
      participantId: string;
      day: number;
      exercise: string;
      sets: number[];
    }
  | {
      type: "DetailsSubmitted";
      id: string;
      at: number;
      participantId: string;
      exercises: [Exercise, Exercise];
    }
  | {
      type: "MaxAdjusted";
      id: string;
      at: number;
      participantId: string;
      exercise: 0 | 1;
      max: number;
    };

/**
 * Before details were shared, DetailsSubmitted and MaxAdjusted were local
 * events. Devices may still hold them: they identify the participant and are
 * copied into the shared log by `legacyToShared`.
 */
type LegacyLocalEvent =
  | {
      type: "DetailsSubmitted";
      at: number;
      participantId: string;
      exercises: [Exercise, Exercise];
    }
  | { type: "MaxAdjusted"; at: number; exercise: 0 | 1; max: number };

export type LocalEvent =
  | { type: "ParticipantSelected"; at: number; participantId: string }
  | LegacyLocalEvent;

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type NewSharedEvent = DistributiveOmit<SharedEvent, "id" | "at">;
export type NewLocalEvent = Omit<Extract<LocalEvent, { type: "ParticipantSelected" }>, "at">;

export type Participant = { participantId: string; name: string };
export type Completion = Extract<SharedEvent, { type: "DayCompleted" }> & { name: string };
export type Details = { participantId: string; exercises: [Exercise, Exercise] };

const byTime = <T extends { at: number }>(a: T, b: T) => a.at - b.at;

export function adventName(events: SharedEvent[]): string | null {
  const created = events.filter((e) => e.type === "AdventCreated").sort(byTime)[0];
  return created?.name ?? null;
}

export function participants(events: SharedEvent[]): Participant[] {
  return events
    .filter((e) => e.type === "ParticipantJoined")
    .sort(byTime)
    .map(({ participantId, name }) => ({ participantId, name }));
}

/** Everyone's completions, earliest per participant and day, in time order. */
function completions(events: SharedEvent[]): Completion[] {
  const names = new Map(participants(events).map((p) => [p.participantId, p.name]));
  const seen = new Set<string>();
  const result: Completion[] = [];
  for (const e of events.filter((e) => e.type === "DayCompleted").sort(byTime)) {
    const key = `${e.participantId}/${e.day}`;
    if (seen.has(key)) continue;
    seen.add(key);
    result.push({ ...e, name: names.get(e.participantId) ?? "" });
  }
  return result;
}

export function completionsForDay(events: SharedEvent[], day: number): Completion[] {
  return completions(events).filter((c) => c.day === day);
}

export function completedDays(
  events: SharedEvent[],
  participantId: string,
): Map<number, Completion> {
  return new Map(
    completions(events)
      .filter((c) => c.participantId === participantId)
      .map((c) => [c.day, c]),
  );
}

/** The lowest day this participant hasn't completed, or null when all are done. */
export function nextDay(events: SharedEvent[], participantId: string): number | null {
  const done = completedDays(events, participantId);
  for (let day = 1; day <= DAYS; day++) if (!done.has(day)) return day;
  return null;
}

/** Which participant this device is, or null before they have joined. */
export function identity(events: LocalEvent[]): string | null {
  let current: string | null = null;
  for (const e of [...events].sort(byTime)) {
    if (e.type === "ParticipantSelected" || e.type === "DetailsSubmitted") {
      current = e.participantId;
    }
  }
  return current;
}

/** A participant's exercises with max adjustments applied, or null if none were submitted. */
export function details(events: SharedEvent[], participantId: string): Details | null {
  let current = null as Details | null;
  for (const e of [...events].sort(byTime)) {
    if (!("participantId" in e) || e.participantId !== participantId) continue;
    if (e.type === "DetailsSubmitted") {
      current = { participantId, exercises: e.exercises };
    } else if (e.type === "MaxAdjusted" && current) {
      const { exercise, max } = e;
      const exercises = current.exercises.map((ex, i) =>
        i === exercise ? { name: ex.name, max } : ex,
      ) as [Exercise, Exercise];
      current = { ...current, exercises };
    }
  }
  return current;
}

/**
 * Shared copies of this device's legacy local details events. Ids are derived
 * from the participant and timestamp, so copying again (on every load, or from
 * a second device) overwrites rather than duplicates.
 */
export function legacyToShared(events: LocalEvent[]): SharedEvent[] {
  const result: SharedEvent[] = [];
  let participantId: string | null = null;
  for (const e of [...events].sort(byTime)) {
    if (e.type === "ParticipantSelected") {
      participantId = e.participantId;
    } else if (e.type === "DetailsSubmitted") {
      participantId = e.participantId;
      result.push({ ...e, id: `legacy:${participantId}:${e.at}:${e.type}` });
    } else if (participantId) {
      result.push({ ...e, participantId, id: `legacy:${participantId}:${e.at}:${e.type}` });
    }
  }
  return result;
}
