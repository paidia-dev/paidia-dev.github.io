/**
 * The program on the page of each language, and what its playground is told.
 * The programs are files of src/content/languages, named by the language's id.
 * The build runs each one, so a program that fails, fails the build.
 */
import { documentHash } from "@paidia/core/data";
import engines from "../content/languages/recorded/engines.json";
import type { RecordedEngine } from "./engine-types.ts";
import { type Language, RECORDED, type Recorded } from "./languages.ts";
import { escapeHtml } from "./escape.ts";
import { outputsOf, TESTS } from "./playgrounds.ts";

const PROGRAMS = import.meta.glob<string>("../content/languages/*.*", {
  eager: true,
  import: "default",
  query: "?raw",
});
const RESULTS = import.meta.glob<string>("../content/languages/recorded/*.html", {
  eager: true,
  import: "default",
  query: "?raw",
});

/** The attributes of Paidia's playground that differ between languages. */
interface Options {
  toolbar?: string;
  /** The outputs to show, where that is not each of them as a whole. */
  tabs?: string;
  /** The build writes the result into the page. */
  precompute?: boolean;
  /** The build writes the goals after each step of a proof into the page. */
  states?: boolean;
  /** It runs by itself once the reader sees it. */
  autorun?: boolean;
  /** The build does not run it. */
  untested?: boolean;
  /** The sentence of a proof after which its first goal stands. */
  opens?: string;
}

/** A proof has steps in place of a run: its goals are there before an engine is. */
const PROOF: Options = { toolbar: "reset step-back step run", states: true, precompute: true };
/** When nothing else is said. */
const RUN: Options = { precompute: true };
const OPTIONS: Record<string, Options> = {
  rocq: { ...PROOF, opens: "Proof." },
  abella: { ...PROOF, opens: "even N \\/ odd N." },
  // Its sound would be a megabyte in the page, and its engine is smaller.
  alphatex: { autorun: true },
  // The build has no graphics card to draw it with, and its engine is small too.
  glsl: { autorun: true },
  // The page that it makes comes before the text of it.
  php: { ...RUN, tabs: "run.page run" },
  // Its button starts the editor's checks: nothing runs, here or in the build.
  rust: { untested: true },
};

function programOf(id: string) {
  const path = Object.keys(PROGRAMS).find((file) => file.startsWith(`../content/languages/${id}.`));
  const code = path && PROGRAMS[path];
  if (!code) throw new Error(`src/content/languages has no program in ${id}`);
  return code.trimEnd();
}

/**
 * The language's playground, as the properties of components/Play.astro. It names every output, so that the
 * build writes the result of each. Tests need an exercise, and so has their tab.
 */
export function playOf({ id }: Language) {
  const { opens: _, ...options } = OPTIONS[id] ?? RUN;
  const tabs = outputsOf(id).filter((output) => output.title !== TESTS);
  const ids = tabs.map((output) => output.id).join(" ");
  return { id: "program", language: id, code: programOf(id), tabs: ids, ...options };
}

/** Where a proof's first goal stands, as "line character" (lib/ui/proof.ts). */
export function firstGoalOf({ id }: Language): string | undefined {
  const { opens } = OPTIONS[id] ?? RUN;
  if (!opens) return undefined;
  const lines = programOf(id).split("\n");
  const line = lines.findIndex((text) => text.endsWith(opens));
  if (line < 0) throw new Error(`${id}: no line of its program ends with "${opens}"`);
  return `${line} ${lines[line]?.length}`;
}

/** That of an engine that this site cannot run (engines.ts): `erlang.beam`. */
const ENGINE_PROGRAMS = import.meta.glob<string>("../content/languages/engines/*.*", {
  eager: true,
  import: "default",
  query: "?raw",
});
const ENGINES: Record<string, RecordedEngine> = engines;

/** What was recorded, once it is of this program and of this version. */
function held<T extends Pick<Recorded, "program" | "version">>(
  name: string,
  recorded: T | undefined,
  code: string,
  version: string,
): T {
  if (recorded?.program !== documentHash(code) || recorded.version !== version)
    throw new Error(
      `${name}: its recorded result is not of this program and version: scripts/record.ts`,
    );
  return recorded;
}

/** An engine's program, and what was recorded of it. */
export function recordedEngine(key: string, version: string) {
  const path = Object.keys(ENGINE_PROGRAMS).find((file) => file.includes(`/${key}.`));
  const code = (path ? ENGINE_PROGRAMS[path] : undefined)?.trimEnd() ?? "";
  return { code, ...held(key, ENGINES[key], code, version) };
}

/**
 * The program of a language that does not run on this site, with the results of a run that was made
 * before, as Paidia's static view drew them (scripts/record.ts). Several have tabs (lib/ui/tabs.ts):
 * the view itself shows the first alone.
 */
export function recordedOf({ id }: Language, version: string): string {
  const { outputs } = held(id, RECORDED[id], programOf(id), version);
  const html = RESULTS[`../content/languages/recorded/${id}.html`];
  if (!html) throw new Error(`${id}: no recorded result: scripts/record.ts`);
  const results = html.split(/<div slot="output-([\w-]+)"/);
  const titles = new Map(outputs.map((output) => [output.id, output.title]));
  const [code = "", ...rest] = results;
  const panes = rest.flatMap((name, n) =>
    n % 2 === 0 ? [{ name, title: titles.get(name) ?? name, html: rest[n + 1] }] : [],
  );
  if (panes.length < 2) return html;
  const tabs = panes.map(
    ({ name, title }, n) =>
      `<button type="button" role="tab" aria-selected="${n === 0}" tabindex="${n === 0 ? 0 : -1}" data-to="${name}">${escapeHtml(title)}</button>`,
  );
  const row = `<div class="recorded-tabs" role="tablist" aria-label="Outputs">${tabs.join("")}</div>`;
  return [
    // In place of the room that the view keeps for a playground's own tabs.
    code.replace(/<div class="pg-tabs-room">.*?<\/div>/s, () => row),
    ...panes.map(
      ({ name, html }, n) =>
        `<div slot="output-${name}" data-pane="${name}" tabindex="0"${n === 0 ? "" : " hidden"}${html}`,
    ),
  ].join("");
}
