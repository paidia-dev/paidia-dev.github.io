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
  "application/vnd.playground.verdicts+json": "verdicts",
  "image/svg+xml": "drawing",
};

const json = <T>(path: string) => JSON.parse(readFileSync(path, "utf8")) as T;

let cached: LanguageInfo[] | undefined;

/** The languages, in the order of the index, read once per build. */
export function languages(): LanguageInfo[] {
  if (cached) return cached;
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  const index = json<{ packages: { id: string; path: string }[] }>(join(dir, "index.json"));
  cached = index.packages.map((p) => {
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
