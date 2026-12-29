// Which builds of a package are engines of their own. That the words fit the packages and the
// languages' document is held by the build of the site.
import { expect, test } from "vitest";
import { enginesOf } from "./engines.ts";
import type { Variant } from "./variants.ts";

const BUILD: Variant = {
  runtime: "wasm",
  needs: ["jspi"],
  asks: true,
  lacks: [],
  runMegabytes: 4,
  editorMegabytes: 1,
};

test("a build that only cannot wait for a line is no engine of its own, and any other needs words", () => {
  const python = { id: "python", live: true };
  expect(enginesOf(python, [BUILD, { ...BUILD, needs: [], asks: false }], new Map())).toEqual([]);
  expect(() => enginesOf(python, [BUILD, { ...BUILD, lacks: ["files"] }], new Map())).toThrow(
    "python: its builds have no words",
  );
});
