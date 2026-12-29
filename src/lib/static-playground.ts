/**
 * A playground as HTML and nothing else, with its code in its colours: Paidia's static view. It is for what
 * `Play.astro` cannot do. In the place of an island before its script is there, `Play.astro` would add the
 * script tag of the elements, and the island's bundle brings them already: a page loads one copy. And
 * `PlayWith.astro` gives a playground parameters, and files that another playground makes.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import { Highlighter } from "@paidia/core/highlight";
import { renderStatic } from "@paidia/core/static";
import { escapeHtml } from "./highlight.ts";

interface Entry {
  id: string;
  name: string;
  path: string;
}
type Grammar = ConstructorParameters<typeof Highlighter>[0][number];

/** A file that another playground of the page makes: its program, or with `output` what that output shows. */
export interface MadeFile {
  name: string;
  from: string;
  output?: string;
}

export interface Extras {
  /** Further attributes of the element, which win over the usual ones. */
  attributes?: Record<string, string | boolean>;
  /** The values of an output's parameters, by the output's id. */
  args?: Record<string, unknown>;
  files?: readonly MadeFile[];
}

export function staticPlayground(
  id: string,
  language: string,
  code: string,
  { attributes, args, files = [] }: Extras = {},
): string {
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
  const html = renderStatic(
    { language, code },
    {
      base: "/paidia/",
      attributes: {
        id,
        tabs: "run",
        toolbar: "reset run stop",
        "data-pg-name": entry.name,
        ...(files.length > 0 ? { notes: true } : {}),
        ...attributes,
      },
      ...(args ? { args } : {}),
      highlight: (_, text) => highlighter.tokenize(grammar.scopeName, text),
    },
  );
  const made = files.map(
    ({ name, from, output }) =>
      `<template data-file="${escapeHtml(name)}" data-from="${escapeHtml(from)}"${output ? ` data-output="${escapeHtml(output)}"` : ""}></template>`,
  );
  return html.replace(/(?=<\/paidia-playground>\s*$)/, made.join(""));
}
