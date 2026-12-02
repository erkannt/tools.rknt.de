import { describe, expect, it } from "vitest";
import { adventHref, parseRoute } from "./route";

const id = "0b6b2c39-5d2c-4b8e-9c63-0b7f1d4e9a21";

describe("parseRoute", () => {
  it("shows the landing page without an advent id", () => {
    expect(parseRoute("")).toEqual({ view: "landing" });
    expect(parseRoute("#/")).toEqual({ view: "landing" });
    expect(parseRoute("#/not-a-uuid")).toEqual({ view: "landing" });
  });

  it("round-trips advent links", () => {
    expect(parseRoute(adventHref(id))).toEqual({ view: "advent", id });
  });

  it("sends old day links to the calendar", () => {
    expect(parseRoute(`#/${id}/day/7`)).toEqual({ view: "advent", id });
  });
});
