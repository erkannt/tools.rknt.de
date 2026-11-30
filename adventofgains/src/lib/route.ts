import { DAYS } from "./program";

export type Route =
  | { view: "landing" }
  | { view: "advent"; id: string }
  | { view: "day"; id: string; day: number };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/** Maps `location.hash` to a view. Anything unrecognised falls back to the landing page. */
export function parseRoute(hash: string): Route {
  const [id, segment, value] = hash.replace(/^#\/?/, "").split("/");
  if (!id || !UUID.test(id)) return { view: "landing" };
  if (segment === "day") {
    const day = Number(value);
    if (Number.isInteger(day) && day >= 1 && day <= DAYS) return { view: "day", id, day };
  }
  return { view: "advent", id };
}

export const adventHref = (id: string) => `#/${id}`;
export const dayHref = (id: string, day: number) => `#/${id}/day/${day}`;
