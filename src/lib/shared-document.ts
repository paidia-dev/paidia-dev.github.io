/**
 * A document that several playgrounds of one page share: a text and a map in
 * the shape that `bindShared()` of `@paidia/core/shared` asks for. It stands
 * in for Yjs and its server on a page that has neither, so it knows one page
 * and no conflicts. Each listener hears the changes of one transaction together.
 */
import type {
  SharedDocument,
  SharedMap,
  SharedMapEvent,
  SharedText,
  SharedTextEvent,
} from "@paidia/core/shared";

type Listener<Event> = (event: Event) => void;

export interface LocalDocument extends SharedDocument {
  readonly text: SharedText;
  readonly map: SharedMap;
}

export function localDocument(start: string): LocalDocument {
  const readers = new Set<Listener<SharedTextEvent>>();
  const watchers = new Set<Listener<SharedMapEvent>>();
  const entries = new Map<string, unknown>();
  let text = start;
  let depth = 0;
  let before = start;
  let changed = new Set<string>();

  /** What became of `before`, as one change: what both texts begin and end with stays. */
  const delta = (): SharedTextEvent["delta"] => {
    const shorter = Math.min(before.length, text.length);
    let head = 0;
    while (head < shorter && before[head] === text[head]) head++;
    let tail = 0;
    while (tail < shorter - head && before.at(-1 - tail) === text.at(-1 - tail)) tail++;
    const gone = before.length - tail - head;
    const added = text.slice(head, text.length - tail);
    return [
      ...(head > 0 ? [{ retain: head }] : []),
      ...(gone > 0 ? [{ delete: gone }] : []),
      ...(added ? [{ insert: added }] : []),
    ];
  };
  const transact = (change: () => void) => {
    if (depth === 0) before = text;
    depth++;
    try {
      change();
    } finally {
      depth--;
    }
    if (depth > 0) return;
    if (text !== before) {
      const event = { delta: delta() };
      for (const tell of readers) tell(event);
    }
    if (changed.size > 0) {
      const event = { keysChanged: changed };
      changed = new Set();
      for (const tell of watchers) tell(event);
    }
  };

  const doc = { transact };
  return {
    transact,
    text: {
      doc,
      toString: () => text,
      insert: (at, added) =>
        transact(() => {
          text = text.slice(0, at) + added + text.slice(at);
        }),
      delete: (at, length) =>
        transact(() => {
          text = text.slice(0, at) + text.slice(at + length);
        }),
      observe: (listener) => void readers.add(listener),
      unobserve: (listener) => void readers.delete(listener),
    },
    map: {
      doc,
      get: (key) => entries.get(key),
      set: (key, value) =>
        transact(() => {
          entries.set(key, value);
          changed.add(key);
        }),
      forEach: (visit) => entries.forEach(visit),
      observe: (listener) => void watchers.add(listener),
      unobserve: (listener) => void watchers.delete(listener),
    },
  };
}
