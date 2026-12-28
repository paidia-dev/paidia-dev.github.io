/**
 * What the built playgrounds directory (PLAYGROUNDS_DIR) says of a language's
 * package, read when the site is built.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

interface Index {
  packages: { id: string; outputs?: { id: string }[] }[];
}

let index: Index | undefined;

/** The ids of a language's outputs, in the order of their tabs. */
export function outputsOf(language: string): readonly string[] {
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  index ??= JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as Index;
  const found = index.packages.find((entry) => entry.id === language);
  return found?.outputs?.map((output) => output.id) ?? [];
}
