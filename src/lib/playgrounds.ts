/**
 * What the built playgrounds directory (PLAYGROUNDS_DIR) says of a language's
 * package, read when the site is built.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface Output {
  id: string;
  /** The words on its tab. */
  title: string;
}
interface Index {
  packages: { id: string; path: string; outputs?: Output[] }[];
}
interface Group extends Output {
  /** The outputs that stand together under the group's title. */
  shows: string[];
}

/** Languages whose outputs stand here as the package groups them: a score is in view while its sound plays. */
const GROUPED: readonly string[] = ["alphatex"];

/** The title of the output that says which tests of an exercise pass. Without tests its tab is not there. */
export const TESTS = "Tests";

let index: Index | undefined;

/** A language's outputs, in the order of their tabs. */
export function outputsOf(language: string): readonly Output[] {
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  index ??= JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as Index;
  const found = index.packages.find((entry) => entry.id === language);
  const outputs = found?.outputs ?? [];
  if (!found || !GROUPED.includes(language)) return outputs;
  const { groups } = JSON.parse(readFileSync(join(dir, found.path, "manifest.json"), "utf8")) as {
    groups: Group[];
  };
  const grouped = groups.flatMap(({ shows }) => shows);
  return [...groups, ...outputs.filter(({ id }) => !grouped.includes(id))];
}
