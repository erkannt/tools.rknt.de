// Event types and projections.
//
// Shared events live in a Yjs doc synced with everyone who has the advent link.
// Local events stay in this browser: they hold the personal details (which
// participant this device is, exercises and max reps).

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
    };

export type LocalEvent =
  | {
      type: "DetailsSubmitted";
      at: number;
      participantId: string;
      exercises: [Exercise, Exercise];
    }
  | { type: "MaxAdjusted"; at: number; exercise: 0 | 1; max: number };

type DistributiveOmit<T, K extends PropertyKey> = T extends unknown ? Omit<T, K> : never;
export type NewSharedEvent = DistributiveOmit<SharedEvent, "id" | "at">;
export type NewLocalEvent = DistributiveOmit<LocalEvent, "at">;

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

export function details(events: LocalEvent[]): Details | null {
  let current = null as Details | null;
  for (const e of [...events].sort(byTime)) {
    if (e.type === "DetailsSubmitted") {
      current = { participantId: e.participantId, exercises: e.exercises };
    } else if (current) {
      const { exercise, max } = e;
      const exercises = current.exercises.map((ex, i) =>
        i === exercise ? { name: ex.name, max } : ex,
      ) as [Exercise, Exercise];
      current = { ...current, exercises };
    }
  }
  return current;
}
