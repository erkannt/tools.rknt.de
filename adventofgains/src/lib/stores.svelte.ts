// Reactive event stores for one advent.
//
// SharedLog: a Yjs doc holding the events everyone in the advent sees. It is
// persisted to IndexedDB and synced through the worktimer sync server, in the
// room named after the advent id. Events live in a Y.Map keyed by event id;
// order is derived from `at`.
//
// LocalLog: an append-only event log in localStorage that never leaves this
// browser.
//
// Both are cached per advent id so the landing page can create an advent and
// hand the same instance over to the advent view. On opening, details from
// legacy local events are copied into the shared log.

import * as Y from "yjs";
import { IndexeddbPersistence } from "y-indexeddb";
import { WebsocketProvider } from "y-websocket";
import {
  legacyToShared,
  type LocalEvent,
  type NewLocalEvent,
  type NewSharedEvent,
  type SharedEvent,
} from "./events";

const SYNC_URL: string =
  (import.meta.env?.VITE_SYNC_URL as string | undefined) ?? "ws://localhost:1234";

export class SharedLog {
  events: SharedEvent[] = $state.raw([]);
  /** Resolves once the IndexedDB copy has been loaded into the doc. */
  readonly loaded: Promise<unknown>;
  #map: Y.Map<SharedEvent>;

  constructor(adventId: string) {
    const room = `adventofgains:${adventId}`;
    const doc = new Y.Doc();
    this.#map = doc.getMap<SharedEvent>("events");
    this.#map.observe(() => {
      this.events = [...this.#map.values()].sort((a, b) => a.at - b.at);
    });
    this.loaded =
      typeof indexedDB !== "undefined"
        ? new IndexeddbPersistence(room, doc).whenSynced
        : Promise.resolve();
    if (typeof WebSocket !== "undefined") new WebsocketProvider(SYNC_URL, room, doc);
  }

  append(event: NewSharedEvent): void {
    const id = crypto.randomUUID();
    this.#map.set(id, { ...event, id, at: Date.now() } as SharedEvent);
  }

  /** Adds events that already have an id and timestamp, skipping ids already present. */
  import(events: SharedEvent[]): void {
    for (const event of events) if (!this.#map.has(event.id)) this.#map.set(event.id, event);
  }
}

export class LocalLog {
  events: LocalEvent[] = $state.raw([]);
  #key: string;

  constructor(adventId: string) {
    this.#key = `adventofgains.${adventId}.local`;
    try {
      const parsed: unknown = JSON.parse(localStorage.getItem(this.#key) ?? "[]");
      if (Array.isArray(parsed)) this.events = parsed;
    } catch {
      // A malformed value should not block the app; start empty.
    }
  }

  append(event: NewLocalEvent): void {
    this.events = [...this.events, { ...event, at: Date.now() } as LocalEvent];
    localStorage.setItem(this.#key, JSON.stringify(this.events));
  }

  /** Forgets everything this browser knows about the advent, i.e. logs out. */
  clear(): void {
    this.events = [];
    localStorage.removeItem(this.#key);
  }
}

const shared = new Map<string, SharedLog>();
const local = new Map<string, LocalLog>();

export function openAdvent(adventId: string): { shared: SharedLog; local: LocalLog } {
  if (!shared.has(adventId)) {
    const s = new SharedLog(adventId);
    const l = new LocalLog(adventId);
    shared.set(adventId, s);
    local.set(adventId, l);
    s.loaded.then(() => s.import(legacyToShared(l.events)));
  }
  return { shared: shared.get(adventId)!, local: local.get(adventId)! };
}
