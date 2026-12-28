// The stand-in for Yjs: its listeners hear each transaction as one change, in
// the form that `bindShared()` reads.
import { expect, test } from "vitest";
import { localDocument } from "./shared-document.ts";

test("a transaction is one change of the text and one of the map", () => {
  const { text, map, transact } = localDocument("one two");
  const heard: unknown[] = [];
  text.observe((event) => heard.push(event.delta));
  map.observe((event) => heard.push([...event.keysChanged]));

  text.insert(3, "!");
  transact(() => {
    text.delete(3, 1);
    text.delete(0, 3);
    text.insert(0, "six");
    map.set("run", 1);
    map.set("check", 2);
  });
  transact(() => {
    text.insert(0, "a");
    text.delete(0, 1);
  });

  expect(`${text}`).toBe("six two");
  expect(heard).toEqual([
    [{ retain: 3 }, { insert: "!" }],
    [{ delete: 4 }, { insert: "six" }],
    ["run", "check"],
  ]);
});
