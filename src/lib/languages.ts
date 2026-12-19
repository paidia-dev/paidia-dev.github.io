/**
 * The languages of the built playgrounds directory (PLAYGROUNDS_DIR), for the
 * pages: each package's name, version, description and outputs, read from its
 * manifest at build time.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";

export interface LanguageInfo {
  id: string;
  name: string;
  version: string;
  description: string;
  aliases: string[];
  /** The titles of the package's outputs. */
  outputs: string[];
  /** The kinds of content its outputs show, by name. */
  kinds: string[];
}

interface Manifest {
  name: string;
  version?: string;
  description?: string;
  aliases: string[];
  outputs: { title: string; kinds: string[] }[];
}

const KINDS: Record<string, string> = {
  "text/x-ansi": "text",
  "text/plain": "text",
  "application/vnd.playground.tree+json": "tree",
  "application/vnd.playground.graph+json": "graph",
  "application/vnd.playground.table+json": "table",
  "application/vnd.playground.code+json": "code",
  "application/vnd.playground.goals+json": "goals",
  "application/vnd.playground.verdicts+json": "verdicts",
  "image/svg+xml": "drawing",
};

/** Packages the playgrounds directory holds that are not ready-made languages (modules/playgrounds.nix). */
const NOT_LISTED = new Set(["lambda-template"]);

const json = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;

let cached: LanguageInfo[] | undefined;

/** The languages, in the order of the index, read once per build. */
export function languages(): LanguageInfo[] {
  if (cached) return cached;
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  const index = json<{ packages: { id: string; path: string }[] }>(join(dir, "index.json"));
  cached = index.packages
    .filter((p) => !NOT_LISTED.has(p.id))
    .map((p) => {
      const manifest = json<Manifest>(join(dir, p.path, "manifest.json"));
      const kinds = new Set<string>();
      for (const output of manifest.outputs)
        for (const kind of output.kinds) {
          const name = KINDS[kind];
          if (name) kinds.add(name);
        }
      return {
        id: p.id,
        name: manifest.name,
        version: manifest.version ?? "",
        description: manifest.description ?? "",
        aliases: manifest.aliases,
        outputs: manifest.outputs.map((o) => o.title),
        kinds: [...kinds],
      };
    });
  return cached;
}

/** Languages by what they are for, by package id; a package not listed is not shown in a group. */
export const LANGUAGE_GROUPS: readonly { title: string; ids: readonly string[] }[] = [
  { title: "General purpose", ids: ["javascript", "typescript", "python", "lua", "rust"] },
  {
    title: "Functional",
    ids: ["haskell", "ocaml", "oxcaml", "sml", "scheme", "scala", "gleam", "koka", "effekt"],
  },
  {
    title: "Proof assistants and logics",
    ids: ["agda", "rocq", "calculus", "lambda", "linear-logic", "logic", "modal-logic", "prolog"],
  },
  { title: "Data and typesetting", ids: ["sql", "typst"] },
];

/** The languages in their groups; one a group does not name goes in the last group. */
export function languageGroups(): { title: string; languages: LanguageInfo[] }[] {
  const all = languages();
  const named = new Set(LANGUAGE_GROUPS.flatMap((g) => g.ids));
  return LANGUAGE_GROUPS.map((group, i, groups) => ({
    title: group.title,
    languages: [
      ...group.ids.flatMap((id) => all.filter((l) => l.id === id)),
      ...(i === groups.length - 1 ? all.filter((l) => !named.has(l.id)) : []),
    ],
  }));
}

/** Where a language opens a runnable example: the switcher where it has an entry, else its row. */
export function languageHref(id: string, inSwitcher: ReadonlySet<string>): string {
  return inSwitcher.has(id)
    ? `/languages/?language=${encodeURIComponent(id)}#switch`
    : `/languages/#${id}`;
}
