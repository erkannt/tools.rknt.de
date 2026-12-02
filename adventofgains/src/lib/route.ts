export type Route =
  | { view: "landing" }
  | { view: "advent"; id: string }
  | { view: "max"; id: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Maps `location.hash` to a view. Anything unrecognised falls back to the
 * landing page, or to the calendar after a valid advent id (such as the old
 * `/day/<n>` links).
 */
export function parseRoute(hash: string): Route {
  const [id, segment] = hash.replace(/^#\/?/, "").split("/");
  if (!id || !UUID.test(id)) return { view: "landing" };
  if (segment === "max") return { view: "max", id };
  return { view: "advent", id };
}

export const adventHref = (id: string) => `#/${id}`;
export const maxHref = (id: string) => `#/${id}/max`;
