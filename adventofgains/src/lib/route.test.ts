import { describe, expect, it } from "vitest";
import { adventHref, dayHref, parseRoute } from "./route";

const id = "0b6b2c39-5d2c-4b8e-9c63-0b7f1d4e9a21";

describe("parseRoute", () => {
  it("shows the landing page without an advent id", () => {
    expect(parseRoute("")).toEqual({ view: "landing" });
    expect(parseRoute("#/")).toEqual({ view: "landing" });
    expect(parseRoute("#/not-a-uuid")).toEqual({ view: "landing" });
  });

  it("round-trips advent and day links", () => {
    expect(parseRoute(adventHref(id))).toEqual({ view: "advent", id });
    expect(parseRoute(dayHref(id, 7))).toEqual({ view: "day", id, day: 7 });
  });

  it("falls back to the calendar for out-of-range days", () => {
    expect(parseRoute(`#/${id}/day/0`)).toEqual({ view: "advent", id });
    expect(parseRoute(`#/${id}/day/31`)).toEqual({ view: "advent", id });
    expect(parseRoute(`#/${id}/day/x`)).toEqual({ view: "advent", id });
  });
});
