/**
 * Makes the results of the languages that do not run on this site
 * (docs/stack-spec.md, 5.16): runs their programs of src/content/languages with
 * Paidia, as `paidia pages` does, and writes into src/content/languages/recorded
 *
 *   <id>.html     the program and its results, as Paidia's static view draws them
 *   index.json    of each the version that ran, its sizes in MB, a hash of the
 *                 program and the titles of its outputs
 *
 *   nix build .#recorded-playgrounds --out-link .cache/recorded
 *   node scripts/record.ts
 *
 * The site's build fails when a program or a language's version is another than
 * the recorded one.
 */
import { mkdir, mkdtemp, readdir, readFile, rm, writeFile } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join, parse } from "node:path";
import { buildPages } from "@paidia/core/build";
import { documentHash } from "@paidia/core/data";
import { fencesFor } from "@paidia/core/fences";
import type { Recorded } from "../src/lib/languages.ts";

const DIR = ".cache/recorded";
const PROGRAMS = "src/content/languages";
const OUT = join(PROGRAMS, "recorded");

interface Index {
  packages: {
    id: string;
    path: string;
    outputs: { id: string; title: string }[];
    variants: { runBytes: number; roles: { outputs: number } }[];
  }[];
}
const json = async (path: string): Promise<unknown> => JSON.parse(await readFile(path, "utf8"));

const { packages } = (await json(join(DIR, "index.json"))) as Index;
const files = new Map((await readdir(PROGRAMS)).map((file) => [parse(file).name, file]));
const fences = fencesFor({ dir: DIR, base: "/paidia/" });
const index: Record<string, Recorded> = {};
const programs = new Map<string, string>();
const site = await mkdtemp(join(tmpdir(), "recorded-"));

for (const { id, path, outputs, variants } of packages) {
  const file = files.get(id);
  const [variant] = variants;
  if (!file || !variant)
    throw new Error(`${id} has no program in ${PROGRAMS}, or nothing to run it`);
  const code = (await readFile(join(PROGRAMS, file), "utf8")).trimEnd();
  const { version } = (await json(join(DIR, path, "manifest.json"))) as { version: string };
  index[id] = {
    version,
    runMegabytes: variant.roles.outputs / 1e6,
    editorMegabytes: (variant.runBytes - variant.roles.outputs) / 1e6,
    program: documentHash(code),
    outputs: outputs.map(({ id, title }) => ({ id, title })),
  };
  programs.set(id, code);
  // An output that is made on demand is computed only where it is named.
  const tabs = outputs.map((output) => output.id).join(" ");
  const html = fences.component({ language: id, code, tabs, precompute: true });
  await writeFile(join(site, `${id}.html`), html);
}

await buildPages(site, { playgrounds: DIR, only: ["outputs"] });

await rm(OUT, { recursive: true, force: true });
await mkdir(OUT);
for (const [id, code] of programs) {
  const html = await readFile(join(site, `${id}.html`), "utf8");
  const found = /<template data-outputs>([\s\S]*?)<\/template>/.exec(html)?.[1] ?? "[]";
  // An output that needs a place in the code has no result, nor have the tests without an exercise.
  const outputs = (JSON.parse(found) as { output: string; status: string }[]).filter(
    ({ status }) => status === "ok",
  );
  if (outputs[0]?.output !== "run") throw new Error(`${id}: the program did not run`);
  // `untested`: the site's build has no package to run it with. The line numbers are the editor's,
  // which does not start: without them no place is kept for them.
  const still = { untested: true, disable: "line-numbers" };
  const tabs = outputs.map(({ output }) => output).join(" ");
  const drawn = fences.component({ language: id, code, tabs, outputs, ...still });
  // The page shows the results as they are drawn, and has no use for them as data.
  const page = drawn.replace(/<template data-outputs>[\s\S]*?<\/template>/, "");
  await writeFile(join(OUT, `${id}.html`), `${page}\n`);
}
await writeFile(join(OUT, "index.json"), `${JSON.stringify(index, null, 2)}\n`);
await rm(site, { recursive: true });
console.log(`${programs.size} results in ${OUT}`);
