/**
 * Makes the results of what does not run on this site: of Elixir
 * (docs/stack-spec.md, 5.16), and of an engine of Erlang and one of Rocq (5.18). Runs their
 * programs of src/content/languages and src/content/languages/engines with
 * Paidia, as `paidia pages` does, and writes into src/content/languages/recorded
 *
 *   <id>.html      the program and its results, as Paidia's static view draws them
 *   index.json     of each language the version that ran, its builds with their
 *                  sizes, a hash of the program and the titles of its outputs
 *   engines.json   of each engine its version, a hash of the program, and what the
 *                  program printed or what stands at the lines of a proof
 *
 *   nix build .#recorded-playgrounds --out-link .cache/recorded
 *   nix build .#recorded-server --out-link .cache/recorded-server
 *   node scripts/record.ts
 *
 * The site's build fails when a program or a language's version is another than
 * the recorded one. The server listens on this machine alone, while the script runs.
 */
import { spawn } from "node:child_process";
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import { createInterface } from "node:readline";
import { buildPages } from "@paidia/core/build";
import { documentHash } from "@paidia/core/data";
import { fencesFor } from "@paidia/core/fences";
import { signRemoteTicket } from "@paidia/protocol";
import type { Answer, Goal, RecordedEngine } from "../src/lib/engine-types.ts";
import type { Recorded } from "../src/lib/languages.ts";
import { type Manifest, type Sizes, variantsOf } from "../src/lib/variants.ts";

const PROGRAMS = "src/content/languages";
const ENGINES = join(PROGRAMS, "engines");
const OUT = join(PROGRAMS, "recorded");
const SERVER = ".cache/recorded-server";

interface Package {
  id: string;
  path: string;
  outputs: { id: string; title: string }[];
  variants: Sizes[];
}
interface Result {
  output: string;
  status: string;
  items: { kind: string; data: unknown }[];
}
/** The goals of a proof after each of its sentences, as the build writes them. */
interface States {
  steps: {
    /** The place after the sentence, in UTF-16 units. */
    at: number;
    outputs?: { items: { data: string | { goals: StateGoal[] } }[] }[];
  }[];
}
interface StateGoal {
  name?: string;
  hypotheses: { names: string[]; type: { text: string } }[];
  conclusion: { text: string };
}

const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));
const packagesOf = async (dir: string) =>
  ((await json(join(dir, "index.json"))) as { packages: Package[] }).packages;
const programs = async (dir: string) =>
  new Map(
    (await readdir(dir, { withFileTypes: true }))
      .filter((entry) => entry.isFile())
      .map(({ name }) => [parse(name).name, join(dir, name)]),
  );

/** The words of a printed item: a text, or one with the stream that it came on. */
const textOf = (data: unknown) =>
  typeof data === "string" ? data : ((data as { text?: string }).text ?? "");

/** Runs a program with a package of the playgrounds directory `dir`. */
async function run(
  dir: string,
  found: Package | undefined,
  file: string | undefined,
  { states = false, ...options }: Partial<Parameters<typeof buildPages>[1]> = {},
) {
  if (!found || !file)
    throw new Error(`${file ?? dir}: a program without a package, or the reverse`);
  const { id, path, outputs } = found;
  const code = (await readFile(file, "utf8")).trimEnd();
  const manifest = (await json(join(dir, path, "manifest.json"))) as Manifest;
  const fences = fencesFor({ dir, base: "/paidia/" });
  const site = await mkdtemp(join(tmpdir(), "recorded-"));
  const page = join(site, "index.html");
  // An output that is made on demand is computed only where it is named.
  const tabs = outputs.map((output) => output.id).join(" ");
  await writeFile(page, fences.component({ language: id, code, tabs, precompute: true, states }));
  const only = states ? (["outputs", "states"] as const) : (["outputs"] as const);
  await buildPages(site, { playgrounds: dir, only, timeoutMs: 120_000, ...options });

  const html = await readFile(page, "utf8");
  const written = /<template data-outputs>([\s\S]*?)<\/template>/.exec(html)?.[1] ?? "[]";
  // An output that needs a place in the code has no result, nor have the tests without an exercise.
  const results = (JSON.parse(written) as Result[]).filter(({ status }) => status === "ok");
  if (results[0]?.output !== "run") throw new Error(`${file}: the program did not run`);
  const [name] = states ? await readdir(join(site, "paidia-states")) : [];
  const { steps } = name
    ? ((await json(join(site, "paidia-states", name))) as States)
    : { steps: [] };
  await rm(site, { recursive: true });

  return {
    code,
    results,
    steps,
    manifest,
    /** What the site's build holds against the program and the language. */
    facts: { version: manifest.version, program: documentHash(code) },
    printed: results[0].items
      .map(({ data }) => textOf(data))
      .join("")
      .trim(),
    /** The program and its results as the static view draws them. */
    drawn() {
      // `untested`: the site's build has no package to run it with. The line numbers are the editor's,
      // which does not start: without them no place is kept for them.
      const still = { untested: true, disable: "line-numbers" };
      const tabs = results.map(({ output }) => output).join(" ");
      const drawn = fences.component({ language: id, code, tabs, outputs: results, ...still });
      // The page shows the results as they are drawn, and has no use for them as data.
      return `${drawn.replace(/<template data-outputs>[\s\S]*?<\/template>/, "")}\n`;
    },
  };
}

const goalOf = ({ name, hypotheses, conclusion }: StateGoal): Goal => ({
  ...(name ? { name } : {}),
  hypotheses: hypotheses.map(({ names, type }) => `${names.join(" ")} : ${type.text}`),
  conclusion: conclusion.text,
});

/** What a reader sees with the cursor at the end of each line of a proof, from its first goal on. */
function answersOf(code: string, steps: States["steps"]): Answer[] {
  const answers = new Map<number, Answer>();
  for (const { at, outputs } of steps) {
    const line = code.slice(0, at).split("\n").length;
    const data = outputs?.[0]?.items[0]?.data;
    if (typeof data === "object") answers.set(line, { line, goals: data.goals.map(goalOf) });
    else if (data && answers.size > 0) answers.set(line, { line, text: data.trim() });
  }
  return [...answers.values()];
}

/** Paidia's server with the engines of `SERVER`, until `close`. */
async function startServer() {
  const server = spawn(
    join(SERVER, "remote/bin/paidia-remote"),
    `${SERVER}/engines --jail unsafe-process --listen 127.0.0.1:0 --stop-on-stdin-close`.split(" "),
    { stdio: ["pipe", "pipe", "ignore"] },
  );
  // It says where it listens, then the secret that signs its tickets, a line each.
  const said = new Map<string, string>();
  for await (const line of createInterface({ input: server.stdout })) {
    const [word = "", value = ""] = line.split(" ");
    said.set(word, value);
    if (said.has("listening") && said.has("secret")) break;
  }
  const url = said.get("listening");
  const secret = said.get("secret");
  if (!url || !secret) throw new Error("the server ended before it listened");
  const key = Uint8Array.from(Buffer.from(secret, "hex"));
  return {
    remote: { url, ticket: () => signRemoteTicket(key, { ttlSeconds: 60, audience: url }) },
    close: () => server.stdin.end(),
  };
}

const drawn = new Map<string, string>();

const DIR = ".cache/recorded";
const files = await programs(PROGRAMS);
const index: Record<string, Recorded> = {};
for (const found of await packagesOf(DIR)) {
  const ran = await run(DIR, found, files.get(found.id));
  index[found.id] = {
    ...ran.facts,
    outputs: found.outputs.map(({ id, title }) => ({ id, title })),
    variants: variantsOf(ran.manifest, found.variants),
  };
  drawn.set(`${found.id}.html`, ran.drawn());
}

const engines: Record<string, RecordedEngine> = {};
const engineFiles = await programs(ENGINES);

// Erlang's own virtual machine needs threads, which Node.js has and GitHub Pages cannot give.
const LIVE = ".cache/playgrounds";
const erlang = (await packagesOf(LIVE)).find(({ id }) => id === "erlang");
const beam = await run(LIVE, erlang, engineFiles.get("erlang.beam"));
engines["erlang.beam"] = { ...beam.facts, output: beam.printed };

// Rocq with MathComp is a program for a server.
const dir = join(SERVER, "playgrounds");
const { remote, close } = await startServer();
const rocq = await run(dir, (await packagesOf(dir))[0], engineFiles.get("rocq.server"), {
  states: true,
  remote,
}).finally(close);
engines["rocq.server"] = {
  ...rocq.facts,
  answers: [
    ...answersOf(rocq.code, rocq.steps),
    { line: rocq.code.split("\n").length, output: rocq.printed },
  ],
};

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const [name, html] of drawn) await writeFile(join(OUT, name), html);
await writeFile(join(OUT, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
await writeFile(join(OUT, "engines.json"), `${JSON.stringify(engines, null, 2)}\n`);
console.log(
  `${Object.keys(index).length} languages and ${Object.keys(engines).length} engines in ${OUT}`,
);
