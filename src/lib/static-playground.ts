/**
 * A playground as HTML and nothing else, with its code in its colours: Paidia's static view. It is for the place
 * of an island before its script is there. `Play.astro` would add the script tag of the elements there, and the
 * island's bundle brings them already: a page loads one copy.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Highlighter } from "@paidia/core/highlight";
import { renderStatic } from "@paidia/core/static";

interface Entry {
  id: string;
  name: string;
  path: string;
}
type Grammar = ConstructorParameters<typeof Highlighter>[0][number];

export function staticPlayground(id: string, language: string, code: string): string {
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  const read = <T>(path: string) => JSON.parse(readFileSync(join(dir, path), "utf8")) as T;
  const entry = read<{ packages: Entry[] }>("index.json").packages.find(
    (one) => one.id === language,
  );
  if (!entry) throw new Error(`no playground for ${language}`);
  const manifest = read<{ grammar: { path: string } }>(`${entry.path}manifest.json`);
  const grammar = read<Grammar>(entry.path + manifest.grammar.path);
  const highlighter = new Highlighter([grammar]);
  return renderStatic(
    { language, code },
    {
      base: "/paidia/",
      attributes: {
        id,
        tabs: "run",
        toolbar: "reset run stop",
        "data-pg-name": entry.name,
      },
      highlight: (_, text) => highlighter.tokenize(grammar.scopeName, text),
    },
  );
}
