/**
 * The languages, for the pages: what the languages' repository says of each
 * (its README's table and its comparison, `.cache/languages`), with what the
 * built playgrounds directory says of those that run here (PLAYGROUNDS_DIR).
 * Read when the site is built, so no number is typed.
 */
import { readFileSync } from "node:fs";
import { join } from "node:path";
import recorded from "../content/languages/recorded/index.json";
import { type Manifest, type Sizes, type Variant, variantsOf } from "./variants.ts";

export type Kind =
  | "General"
  | "Web"
  | "Data and rules"
  | "Systems"
  | "Functional"
  | "Proofs and logic"
  | "Diagrams and pictures"
  | "Science"
  | "Games, music and prose";

export interface Language {
  id: string;
  /** The name in lists, such as "x86-64 NASM". */
  name: string;
  /** The name in its own repository, such as "x86-64 assembly (NASM)". */
  fullName: string;
  /** What runs it. */
  engine: string;
  /** Running and the editor together, in MB; `undefined` for one that needs a server. */
  megabytes: number | undefined;
  /** What a first Run loads, in MB; `undefined` for one that does not run in a browser. */
  runMegabytes: number | undefined;
  /** What the editor loads beside that; for Rust, which only has an editor, all of it. */
  editorMegabytes: number | undefined;
  /** What is worth knowing, in a few words. */
  note: string;
  /** How many look for it: 1 most, 3 fewest. */
  tier: 1 | 2 | 3;
  kinds: readonly Kind[];
  input: boolean;
  files: boolean;
  tests: boolean;
  session: boolean;
  /** The builds of its package, the first that a browser can run first. */
  variants: readonly Variant[];
  /** Runs on this site. Elixir shows recorded results (docs/stack-spec.md, 5.16); the others need a server. */
  live: boolean;
}

/** A language that ran before the site was built (scripts/record.ts), and with what. */
export interface Recorded {
  version: string;
  /** Paidia's hash of the program that ran. */
  program: string;
  /** Every output of the language, also one that the page has no result of. */
  outputs: { id: string; title: string }[];
  variants: Variant[];
}
export const RECORDED: Record<string, Recorded> = recorded;

/** Shorter names for lists. */
const SHORT: Record<string, string> = {
  arm64: "ARM64",
  mips: "MIPS",
  riscv: "RISC-V",
  "x86-64-gas": "x86-64 GNU",
  "x86-64": "x86-64 NASM",
  dot: "Graphviz",
  "latex-math": "LaTeX formulas",
  smiles: "Molecules",
  messageformat: "MessageFormat",
};

/** Other names that people type for a language. */
export const ALSO: Record<string, string> = {
  csharp: "csharp dotnet c sharp",
  fsharp: "fsharp dotnet f sharp",
  cpp: "cpp cplusplus",
  shell: "bash sh terminal",
  rocq: "coq",
  "rocq-server": "coq ssreflect mathcomp",
  typst: "latex",
  "latex-math": "tex mathjax katex equation mathematics braille",
  smiles: "chemistry molecule rdkit",
  dot: "dot gv graph diagram",
  glsl: "shader fragment frag webgl shadertoy graphics",
  d2: "diagram architecture flowchart",
  dbml: "database schema diagram",
  chess: "pgn fen",
  "go-game": "baduk weiqi goban sgf",
  alphatex: "music score guitar tab notes",
  ink: "story inkle interactive fiction game",
  english: "prose grammar spelling harper writing",
  "github-actions": "workflow yaml ci",
  messageformat: "mf2 icu plural translation i18n",
  cedar: "policy authorization permissions",
  sparql: "rdf graph triples",
  catala: "law tax",
  beancount: "accounting ledger bookkeeping",
  openqasm: "qasm quantum circuit",
  qsharp: "qsharp q sharp quantum circuit",
  sql: "sqlite database postgres mysql",
  python: "pyodide numpy",
  "python-manim": "manim manimgx mathematics animation video 3blue1brown",
  javascript: "js node",
  typescript: "ts",
  clojurescript: "clojure",
  go: "golang",
  wat: "wasm wat",
  sml: "sml",
};

/** By how many people look for them: a judgement, the most wanted first. All others follow by the alphabet. */
const POPULAR: readonly (readonly string[])[] = [
  "python javascript typescript sql html css java c cpp csharp go rust php ruby r shell".split(" "),
  "haskell scala dart elixir lua ocaml fsharp erlang clojurescript zig fortran nix prolog scheme typst latex-math dot chess github-actions d2 jq riscv wat".split(
    " ",
  ),
];

/** What each is for; one may have several. */
const KINDS: Record<Kind, string> = {
  General: "python javascript typescript java csharp go php ruby lua dart shell",
  Web: "html css javascript typescript php clojurescript dart wat gleam messageformat",
  "Data and rules":
    "sql r python jq uiua bqn minizinc clingo sparql dbml beancount cedar catala messageformat",
  Systems:
    "c cpp rust go zig fortran llvm-ir arm64 mips riscv x86-64-gas x86-64 wat forth shell nix github-actions",
  Functional:
    "haskell ocaml oxcaml fsharp scala elixir erlang scheme common-lisp clojurescript sml koka effekt gleam lambda idris2 agda",
  "Proofs and logic":
    "rocq agda idris2 lean rocq-server abella twelf rzk smtlib prolog elpi logic modal-logic linear-logic calculus lambda egglog clingo",
  "Diagrams and pictures": "dot d2 dbml glsl python-manim logo smiles",
  Science: "python python-manim r fortran latex-math smiles openqasm qsharp",
  "Games, music and prose": "chess go-game alphatex ink english typst logo",
};

export const KIND_NAMES = Object.keys(KINDS) as readonly Kind[];

const read = (path: string) => readFileSync(join(process.cwd(), ".cache/languages", path), "utf8");
const cells = (row: string) =>
  row
    .split("|")
    .slice(1, -1)
    .map((cell) => cell.trim());
const words = (markdown = "") =>
  markdown
    .replace(/\[([^\]]+)\]\([^)]+\)/g, "$1")
    .replace(/[*`]/g, "")
    .trim();
const rowsOf = (markdown: string) => markdown.split("\n").filter((line) => line.startsWith("| ["));

interface Index {
  packages: {
    id: string;
    path: string;
    variants: Sizes[];
  }[];
}

const manifestOf = (path: string) =>
  JSON.parse(readFileSync(join(path, "manifest.json"), "utf8")) as Manifest;

function readLanguages(): readonly Language[] {
  const dir = process.env["PLAYGROUNDS_DIR"];
  if (!dir) throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory");
  const index = JSON.parse(readFileSync(join(dir, "index.json"), "utf8")) as Index;
  const table =
    /<!-- compare:[\s\S]*?<!-- \/compare -->/.exec(read("docs/languages.md"))?.[0] ?? "";
  const can = new Map(
    rowsOf(table).map((row) => {
      const [name, ...columns] = cells(row);
      return [/#([\w-]+)/.exec(name ?? "")?.[1], columns] as const;
    }),
  );
  const yes = (id: string, column: number) => (can.get(id)?.[column] ?? "") !== "";
  const languages = rowsOf(read("README.md"))
    .filter((row) => row.includes("docs/languages.md#"))
    .map((row): Language => {
      const [name, code, engine, download, note] = cells(row);
      const id = words(code);
      const fullName = words(name);
      const size = Number.parseFloat(download ?? "");
      const built = index.packages.find((entry) => entry.id === id);
      const variants = built
        ? variantsOf(manifestOf(join(dir, built.path)), built.variants)
        : (RECORDED[id]?.variants ?? []);
      const [first] = variants;
      // Rust's package has the editor's checks alone: nothing in it runs.
      const run = id === "rust" ? 0 : (first?.runMegabytes ?? 0);
      const tier = POPULAR.findIndex((ids) => ids.includes(id));
      return {
        id,
        name: SHORT[id] ?? fullName,
        fullName,
        engine: words(engine),
        megabytes: Number.isNaN(size) ? undefined : size,
        runMegabytes: run || undefined,
        editorMegabytes: first && first.runMegabytes + first.editorMegabytes - run,
        note: words(note),
        tier: tier === 0 ? 1 : tier === 1 ? 2 : 3,
        kinds: KIND_NAMES.filter((kind) => KINDS[kind].split(" ").includes(id)),
        input: yes(id, 0),
        files: yes(id, 3),
        tests: yes(id, 4),
        session: yes(id, 5),
        variants,
        live: built !== undefined,
      };
    });
  const order = POPULAR.flat();
  return languages.sort(
    (a, b) =>
      a.tier - b.tier ||
      (a.tier < 3 ? order.indexOf(a.id) - order.indexOf(b.id) : a.name.localeCompare(b.name, "en")),
  );
}

let known: readonly Language[] | undefined;

/** Every language, the most wanted first. */
export function allLanguages(): readonly Language[] {
  known ??= readLanguages();
  return known;
}

/** Those that run in a browser: all but the ones that need a server. */
export const languages = () =>
  allLanguages().filter((language) => language.megabytes !== undefined);

export function languageOf(id: string): Language {
  const language = allLanguages().find((entry) => entry.id === id);
  if (!language) throw new Error(`no language with the id ${id}`);
  return language;
}

/** A size as Run's button writes it: "440 kB", "10.1 MB". */
export const sizeOf = (megabytes: number) =>
  megabytes < 1 ? `${Math.round(megabytes * 1000)} kB` : `${Number(megabytes.toFixed(1))} MB`;

/** What a list's tooltip says of a language: what runs it, its size, and Rust's one surprise. */
export const summaryOf = (language: Language) =>
  [
    `${language.engine}, ${language.megabytes === undefined ? "on a server" : sizeOf(language.megabytes)}`,
    ...(language.id === "rust" ? ["Checks programs, does not run them"] : []),
  ].join(". ");
