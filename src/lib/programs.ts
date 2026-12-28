/**
 * The program on the page of each language, and what its playground is told.
 * The programs are files of src/content/languages, named by the language's id.
 * The build runs each one, so a program that fails, fails the build.
 */
import { documentHash } from "@paidia/core/data";
import { type Language, RECORDED } from "./languages.ts";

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
  /** The outputs that the page shows; the others stay in Paidia's documentation. */
  tabs?: string;
  toolbar?: string;
  /** The build writes the result into the page. */
  precompute?: boolean;
  /** The build writes the goals after each step of a proof into the page. */
  states?: boolean;
  /** The build does not run it. */
  untested?: boolean;
  /** The sentence of a proof after which its first goal stands. */
  opens?: string;
}

/** A proof has steps in place of a run: its goals are there before an engine is. */
const PROOF: Options = { tabs: "goals", toolbar: "reset step-back step", states: true };
/** What Run shows, when nothing else is said. */
const RUN: Options = { tabs: "run", precompute: true };
const OPTIONS: Record<string, Options> = {
  html: { tabs: "page", precompute: true },
  css: { tabs: "page", precompute: true },
  rocq: { ...PROOF, opens: "Proof." },
  abella: { ...PROOF, opens: "plus M (s N) (s K)." },
  // Its button starts the editor's checks: nothing runs, here or in the build.
  rust: { tabs: "none", untested: true },
  clingo: { tabs: "answers", precompute: true },
  egglog: { tabs: "run graph", precompute: true },
  logic: { tabs: "countermodel", precompute: true },
  "modal-logic": { tabs: "countermodel", precompute: true },
  calculus: { tabs: "proof", precompute: true },
  "linear-logic": { tabs: "proof", precompute: true },
  arm64: { tabs: "registers", precompute: true },
  mips: { tabs: "run registers", precompute: true },
  riscv: { tabs: "run registers", precompute: true },
  "x86-64": { tabs: "registers", precompute: true },
  "x86-64-gas": { tabs: "run registers", precompute: true },
};

function programOf(id: string) {
  const path = Object.keys(PROGRAMS).find((file) => file.startsWith(`../content/languages/${id}.`));
  const code = path && PROGRAMS[path];
  if (!code) throw new Error(`src/content/languages has no program in ${id}`);
  return code.trimEnd();
}

/** The language's playground, as the properties of components/Play.astro. */
export function playOf({ id }: Language) {
  const { opens: _, ...options } = OPTIONS[id] ?? RUN;
  return { id: "program", language: id, code: programOf(id), ...options };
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

/**
 * The program of a language that does not run on this site, with the result of a
 * run that was made before, as Paidia's static view drew it (scripts/record.ts).
 */
export function recordedOf({ id }: Language, version: string): string {
  const recorded = RECORDED[id];
  const html = RESULTS[`../content/languages/recorded/${id}.html`];
  if (!html || recorded?.program !== documentHash(programOf(id)) || recorded.version !== version)
    throw new Error(
      `${id}: its recorded result is not of this program and version: scripts/record.ts`,
    );
  return html;
}
