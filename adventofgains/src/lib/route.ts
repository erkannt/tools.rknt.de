export type Route = { view: "landing" } | { view: "advent"; id: string };

const UUID = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;

/**
 * Maps `location.hash` to a view. Anything unrecognised falls back to the
 * landing page; anything after a valid advent id (such as the old
 * `/day/<n>` links) is ignored.
 */
export function parseRoute(hash: string): Route {
  const [id] = hash.replace(/^#\/?/, "").split("/");
  if (!id || !UUID.test(id)) return { view: "landing" };
  return { view: "advent", id };
}

export const adventHref = (id: string) => `#/${id}`;
