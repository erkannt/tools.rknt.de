import { describe, expect, it } from "vitest";
import {
  adventName,
  completedDays,
  completionsForDay,
  details,
  identity,
  legacyToShared,
  nextDay,
  participants,
  type LocalEvent,
  type SharedEvent,
} from "./events";

let n = 0;
const joined = (participantId: string, name: string, at: number): SharedEvent => ({
  type: "ParticipantJoined",
  id: `e${n++}`,
  at,
  participantId,
  name,
});
const completed = (participantId: string, day: number, at: number): SharedEvent => ({
  type: "DayCompleted",
  id: `e${n++}`,
  at,
  participantId,
  day,
  exercise: "pushups",
  sets: [4, 3, 2, 1],
});

describe("adventName", () => {
  it("is null until the creation event has synced", () => {
    expect(adventName([])).toBeNull();
  });

  it("uses the earliest creation event", () => {
    expect(
      adventName([
        { type: "AdventCreated", id: "b", at: 2, name: "later" },
        { type: "AdventCreated", id: "a", at: 1, name: "first" },
      ]),
    ).toBe("first");
  });
});

describe("participants", () => {
  it("lists participants in join order", () => {
    expect(participants([joined("b", "Bo", 2), joined("a", "Al", 1)])).toEqual([
      { participantId: "a", name: "Al" },
      { participantId: "b", name: "Bo" },
    ]);
  });
});

describe("completionsForDay", () => {
  const events = [
    joined("a", "Al", 0),
    joined("b", "Bo", 0),
    completed("b", 1, 10),
    completed("a", 1, 20),
    completed("a", 2, 30),
  ];

  it("orders completions by timestamp and attaches names", () => {
    expect(completionsForDay(events, 1).map((c) => c.name)).toEqual(["Bo", "Al"]);
  });

  it("keeps only the earliest completion when two devices complete the same day", () => {
    const dupes = [...events, completed("b", 1, 5)];
    const day1 = completionsForDay(dupes, 1);
    expect(day1).toHaveLength(2);
    expect(day1[0].at).toBe(5);
  });
});

describe("nextDay", () => {
  it("is day 1 for a new participant", () => {
    expect(nextDay([], "a")).toBe(1);
  });

  it("is the lowest day not yet completed", () => {
    expect(nextDay([completed("a", 1, 1), completed("a", 3, 2)], "a")).toBe(2);
  });

  it("is null once all days are done", () => {
    const all = Array.from({ length: 30 }, (_, i) => completed("a", i + 1, i));
    expect(nextDay(all, "a")).toBeNull();
  });

  it("ignores other participants", () => {
    expect(nextDay([completed("b", 1, 1)], "a")).toBe(1);
    expect(completedDays([completed("b", 1, 1)], "a").size).toBe(0);
  });
});

const exercises = [
  { name: "pushups", max: 10 },
  { name: "squats", max: 20 },
] as [{ name: string; max: number }, { name: string; max: number }];

describe("identity", () => {
  it("is null before joining", () => {
    expect(identity([])).toBeNull();
  });

  it("is the latest selected participant", () => {
    expect(
      identity([
        { type: "ParticipantSelected", at: 2, participantId: "b" },
        { type: "ParticipantSelected", at: 1, participantId: "a" },
      ]),
    ).toBe("b");
  });

  it("reads legacy local details", () => {
    expect(identity([{ type: "DetailsSubmitted", at: 1, participantId: "a", exercises }])).toBe(
      "a",
    );
  });
});

describe("details", () => {
  const submitted: SharedEvent = {
    type: "DetailsSubmitted",
    id: "d",
    at: 1,
    participantId: "a",
    exercises,
  };
  const adjusted = (participantId: string, at: number, max: number): SharedEvent => ({
    type: "MaxAdjusted",
    id: `m${at}`,
    at,
    participantId,
    exercise: 1,
    max,
  });

  it("is null before details are submitted", () => {
    expect(details([], "a")).toBeNull();
  });

  it("applies the participant's max adjustments on top of the submitted details", () => {
    expect(details([adjusted("a", 3, 25), submitted, adjusted("b", 2, 99)], "a")).toEqual({
      participantId: "a",
      exercises: [
        { name: "pushups", max: 10 },
        { name: "squats", max: 25 },
      ],
    });
  });

  it("ignores other participants' details", () => {
    expect(details([submitted], "b")).toBeNull();
  });
});

describe("legacyToShared", () => {
  const legacy: LocalEvent[] = [
    { type: "MaxAdjusted", at: 2, exercise: 1, max: 25 },
    { type: "DetailsSubmitted", at: 1, participantId: "a", exercises },
  ];

  it("attributes legacy max adjustments to the participant", () => {
    const events = legacyToShared(legacy);
    expect(events.map((e) => e.type)).toEqual(["DetailsSubmitted", "MaxAdjusted"]);
    expect(details(events, "a")?.exercises[1].max).toBe(25);
  });

  it("produces the same ids every time, so copying again does not duplicate", () => {
    expect(legacyToShared(legacy).map((e) => e.id)).toEqual(
      legacyToShared([...legacy].reverse()).map((e) => e.id),
    );
  });

  it("has nothing to copy for devices that joined after details were shared", () => {
    expect(legacyToShared([{ type: "ParticipantSelected", at: 1, participantId: "a" }])).toEqual(
      [],
    );
  });
});
