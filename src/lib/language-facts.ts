/**
 * What a language's page says of it: up to seven facts, and the libraries a
 * site can add. Both come from the language's entry in the languages'
 * document (`docs/languages.md`), a list of lines such as "- **Editor:** …".
 * What has a fixed form is read from there. The rest is written by hand in the
 * tables below, each fact with the words of the entry that say it: the build
 * fails once the entry says something else.
 */
import { type Language, sizeOf } from "./languages.ts";

export interface Fact {
  icon: string;
  text: string;
}

/** A fact written by hand, and the words of the language's entry that it rests on. */
type Written = readonly [text: string, source: string];

/** An entry of the document: its text as one line, its version, and its lines by their names. */
export interface Entry {
  text: string;
  version: string;
  lines: ReadonlyMap<string, string>;
}

const oneLine = (text: string) => text.replace(/\s+/g, " ").trim();

/** The entries of the document, by the language's id. */
export function entriesOf(markdown: string): ReadonlyMap<string, Entry> {
  const entries = new Map<string, Entry>();
  for (const part of markdown.split(/^(?=<a id=")/m)) {
    const [, id, version, body] =
      /^<a id="([\w-]+)"><\/a>\n### .+\n\n`.*?` · (.+)\n([\s\S]*?)(?=^#|$(?![\s\S]))/m.exec(part) ??
      [];
    if (!id || !version || !body) continue;
    const lines = [...body.matchAll(/^- \*\*(\w+):\*\* ([\s\S]*?)(?=^- |^$|$(?![\s\S]))/gm)];
    entries.set(id, {
      text: oneLine(body),
      version: version.trim(),
      lines: new Map(lines.map(([, name = "", text = ""]) => [name, oneLine(text)])),
    });
  }
  return entries;
}

/** "a, b and c" */
const listOf = (words: readonly string[]) =>
  words.length < 2 ? words.join("") : `${words.slice(0, -1).join(", ")} and ${words.at(-1)}`;

/** What an entry's "Editor" says, in the same few words for every language. */
export function editorWords(line: string): string {
  const has = (pattern: RegExp) => pattern.test(line);
  const hover = has(/\bhover\b/i) && !has(/no hover/);
  const words = [
    "errors",
    ...(has(/(?<!reader )\btypes\b/) ? ["types"] : hover ? ["help on hover"] : []),
    ...(has(/\bcompletion\b/i) ? ["completion"] : []),
    ...(has(/\b(rename|renaming)\b/) ? ["renaming"] : []),
    ...(has(/\bformatting\b|\bformats\./) ? ["formatting"] : []),
  ];
  const text = words.length === 1 ? "errors are marked" : listOf(words);
  return text.charAt(0).toUpperCase() + text.slice(1);
}

/** Those of which the README's column "Runs on" says more than the version does. */
const BY_ENGINE = new Set(["python", "c", "cpp", "java", "scala", "typescript"]);

/** What runs it, with a version. */
export function engineWords(id: string, name: string, engine: string, version: string): string {
  if (engine.startsWith("The browser")) return "The browser's own engine";
  if (BY_ENGINE.has(id)) return engine;
  if (/^\D/.test(version)) return version;
  return `${name}${/\d$/.test(name) ? ", version" : ""} ${version}`;
}

/** The entries whose "Editor" only refers to that of another language. */
const EDITOR_AS: Record<string, string> = { cpp: "c", oxcaml: "ocaml", "x86-64-gas": "x86-64" };

/** What a result looks like, where it is more than text. */
const RESULTS: Record<string, readonly [icon: string, ...Written]> = {
  python: [
    "chart-line",
    "Charts with matplotlib, which a site adds",
    "matplotlib's figures as images",
  ],
  r: ["chart-line", "Plots as pictures", "with plots as SVG"],
  logo: ["pen-tool", "Pictures that the turtle draws", "then the turtle's drawing"],
  uiua: ["image", "Pictures of large arrays", "an image array is a picture"],
  html: ["app-window", "The page, drawn as the reader types", "draws the page as the reader types"],
  css: ["app-window", "The page, drawn as the reader types", "for, as the reader types"],
  php: ["app-window", "Web pages that a program prints", "that a program prints is drawn"],
  typst: ["file-text", "The pages of the document", "each page as SVG"],
  sql: ["table-2", "Tables, and the schema", "shows each query's result as a table"],
  prolog: ["table-2", "Tables of answers, and proof trees", "?- Goal.`, as a table"],
  elpi: ["table-2", "Tables of answers", "in a table with the constraints"],
  clingo: ["table-2", "Answer sets as tables", "Answer sets, each as a table"],
  minizinc: ["table-2", "Solutions as tables", "Solution, each as a table"],
  smtlib: ["table-2", "Answers, models and proofs", "Model, as a table; Unsat core"],
  egglog: ["waypoints", "A drawing of the e-graph", "E-graph, drawn"],
  rocq: ["footprints", "The goals after each step of a proof", "steps through a proof"],
  abella: ["footprints", "The goals after each step of a proof", "steps through a proof"],
  agda: ["target", "The goal of each hole", "a hole's goal and context"],
  rzk: ["target", "The goal of each hole, and diagrams", "goal and context; Diagrams"],
  idris2: ["target", "The goal of each hole", "Holes, the goal and context of each"],
  twelf: ["eye", "What Twelf proved, and answers", "Theorems, what it proved"],
  logic: ["waypoints", "Proofs, countermodels and truth tables", "Countermodel; Step by step"],
  "linear-logic": ["waypoints", "Proofs and proof nets", "Proof net"],
  "modal-logic": ["waypoints", "Proofs and Kripke models", "a Kripke model"],
  lambda: ["waypoints", "Types, normal forms and derivations", "the type and the normal form"],
  calculus: ["waypoints", "Proofs as trees and in Fitch's form", "Fitch proof"],
  arm64: ["cpu", "Registers, memory and each step", "Registers; Memory; Steps"],
  mips: ["cpu", "Registers, memory and each step", "Registers; Memory; Steps"],
  riscv: ["cpu", "Registers, memory and each step", "Registers; Memory; Steps"],
  "x86-64": ["cpu", "Registers, memory and machine code", "Registers; Memory; Machine code"],
  "x86-64-gas": ["cpu", "Registers, memory and machine code", "Registers; Memory; Machine code"],
  "llvm-ir": ["waypoints", "A drawing of the control flow", "Control flow, that of each function"],
  wat: ["table-2", "A table of what functions return", "functions return, as a table"],
  c: ["eye", "The LLVM IR and WebAssembly a program becomes", "WebAssembly; LLVM IR"],
  cpp: ["eye", "The LLVM IR and WebAssembly a program becomes", "WebAssembly; LLVM IR"],
  fortran: ["eye", "The LLVM IR and WebAssembly a program becomes", "LLVM IR; WebAssembly"],
  zig: ["eye", "The WebAssembly beside the code", "WebAssembly, beside the code"],
  go: ["eye", "The compiler's assembly beside the code", "Assembly, the compiler's"],
  java: ["eye", "The bytecode of the class files", "Bytecode, that of the class files"],
  csharp: ["eye", "The program in .NET's own code", "in .NET's intermediate language"],
  fsharp: ["eye", "The types that F# infers", "Types, those that F# infers"],
  lua: ["eye", "The bytecode of each line", "each instruction linked to its line"],
  ruby: ["eye", "Inferred types, bytecode and syntax tree", "TypeProf infers; Bytecode; Syntax"],
  typescript: [
    "eye",
    "The JavaScript a program becomes",
    "JavaScript, what the program was turned into",
  ],
  gleam: [
    "eye",
    "The JavaScript and Erlang a program becomes",
    "JavaScript and Erlang, the code that",
  ],
  erlang: ["eye", "Core Erlang and BEAM assembly", "Core Erlang; BEAM assembly"],
  elixir: ["eye", "The program's syntax tree", "the program's syntax tree"],
  rust: ["eye", "What a macro becomes", "Expand macro, for the macro at the cursor"],
  scheme: ["eye", "What a macro becomes", "Expanded, the macro at the cursor"],
  "common-lisp": ["eye", "What a macro becomes, and bytecode", "Expanded, the macro at the cursor"],
  bqn: ["eye", "A drawing of how a line is read", "a drawing of how each statement is parsed"],
  nix: ["eye", "Values as Nix or as JSON", "JSON, the value as that"],
  shell: ["file-text", "Output, and the files a script leaves", "a script leaves are shown"],
  sml: ["eye", "The type of each declaration", "each declaration's bindings"],
  ocaml: ["eye", "The type and value of each definition", "with the toplevel's answers"],
  oxcaml: ["eye", "The type and value of each definition", "with the toplevel's answers"],
  forth: ["table-2", "The stacks that a program leaves", "then the stacks it leaves, as tables"],
};

/** How an exercise's tests are written. */
const TESTS: Record<string, Written> = {
  python: ["Tests with assert or unittest", "with `assert`, or the methods of a `unittest"],
  javascript: ["Tests with node:test", "of `node:test`"],
  typescript: ["Tests with node:test", "of `node:test`"],
  java: ["Tests with JUnit", "with JUnit 5's assertions"],
  go: ["Tests with Go's package testing", "(t *testing.T)"],
  ruby: ["Tests with Minitest", "Minitest: "],
  zig: ["Tests in blocks named test", "a `test` block"],
  haskell: ["Tests with HUnit", "in HUnit's notation"],
  ocaml: ["Tests with Check and QCheck", "`Check.property` with QCheck"],
  oxcaml: ["Tests with Check and QCheck", "`Check.property` with QCheck"],
  elixir: ["Tests with ExUnit", "ExUnit: "],
  erlang: ["Tests with EUnit", "EUnit: "],
  gleam: ["Tests with assert", "with `assert`"],
  clojurescript: ["Tests with cljs.test", "of `cljs.test`"],
  scheme: ["Tests with (chibi test)", "of `(chibi test)`"],
  prolog: ["Tests with plunit", "plunit: "],
  nix: ["Tests as in lib.runTests", "what `lib.runTests` takes"],
  uiua: ["Tests in Uiua's test blocks", "in a `test` block"],
  rocq: ["An exercise is a theorem to prove", "theorem of that name must be proved"],
  arm64: ["Tests of registers and memory", "each thing that the program leaves"],
  mips: ["Tests of registers and memory", "each thing that the program leaves"],
  riscv: ["Tests of registers and memory", "each thing that the program leaves"],
  "x86-64": ["Tests of registers and memory", "each thing that the program leaves"],
  "x86-64-gas": ["Tests of registers and memory", "**Tests:** as with NASM"],
  "llvm-ir": ["Tests of what variables hold", "each variable that the program leaves"],
};

/** What the cells of a notebook share. */
const SESSIONS: Record<string, Written> = {
  python: ["Notebook cells keep names, files and imports", "keeps names, imports, files"],
  ocaml: ["Notebook cells keep definitions and files", "keeps definitions, the toplevel's"],
  oxcaml: ["Notebook cells keep definitions and files", "**Session:** as for OCaml"],
};

/** The limit that most readers meet first. */
const LIMITS: Record<string, Written> = {
  python: ["No threads, processes or network", "no threads, processes, network"],
  javascript: ["No DOM, network or Node.js modules", "(the DOM), no network and none of Node.js"],
  typescript: ["No DOM, network or Node.js modules", "**Limits:** as for JavaScript"],
  java: ["No thread pools, virtual threads or network", "no thread pools, virtual threads"],
  c: ["A program has 32 bits", "a program has 32 bits"],
  cpp: ["A program has 32 bits", "a program has 32 bits"],
  csharp: ["One thread, no processes and no network", "`new Thread`, no process and no network"],
  fsharp: ["One thread, no processes and no network", "`new Thread`, no process and no network"],
  go: ["Takes about 1 GB of memory", "takes about 1 GB of memory"],
  haskell: ["Takes about 1 GB of memory", "takes about 1 GB of memory"],
  rust: ["Checks programs, does not run them", "Rust is checked and does not run"],
  php: ["No network, gd, intl or curl", "intl, gd, zlib, sodium, openssl, gmp, curl and mysqli"],
  ruby: ["No threads, processes or network", "no threads, `Timeout`, processes, network"],
  r: ["No network and no other programs", "no network, no other programs"],
  shell: ["Like GNU Bash, but not Bash itself", "not GNU Bash itself"],
  scala: ["Too slow in Safari and too large for phones", "far too slow in Safari"],
  dart: ["No Flutter, isolates or network", "no Flutter, no isolates and no network"],
  lua: ["No files, other programs or network", "no files, no other programs, no network"],
  zig: ["No threads, network or C code", "no threads, no network and no C code"],
  fortran: ["No coarrays yet", "does not compile coarrays"],
  elixir: ["Firefox and Safari need an isolated page", "Firefox and Safari run it only on a page"],
  erlang: ["Fewer features outside Chrome and Edge", "AtomVM lacks regular expressions"],
  clojurescript: ["Not Clojure on the JVM", "this is not Clojure on the JVM"],
  "common-lisp": ["No threads, sockets or ASDF", "no C compiler, threads, sockets or ASDF"],
  ocaml: ["A whole number has 31 bits", "an `int` has 31 bits"],
  oxcaml: ["A whole number has 31 bits", "an `int` is as wide as in OCaml here"],
  sml: ["A whole number has 31 bits", "an `int` has 31 bits"],
  bqn: ["No files, processes or network", "no files of the reader's, no processes"],
  uiua: ["No animations, files, sound or network", "files, sound or network"],
  forth: ["A cell has 32 bits", "a cell has 32 bits"],
  logo: ["No sound, files or animation", "no sound, file, mouse or animation"],
  html: ["No scripts, and nothing from the web", "scripts do not run, and nothing is loaded"],
  typst: ["No packages of Typst Universe", "no packages of Typst Universe"],
  nix: ["Nothing is built or fetched", "nothing is built or fetched"],
  sql: ["Each Run starts with a new database", "the script in a new database in memory"],
  arm64: ["No floating point, vectors or atomics", "no floating point, vectors or atomics"],
  mips: ["No files and no display", "no files and no display"],
  riscv: ["No files, display or interrupts", "no files, no display and no interrupts"],
  "x86-64": ["No threads, processes or network", "no threads, no other process and no network"],
  "x86-64-gas": ["No threads, processes or network", "**Limits:** as with NASM"],
  "llvm-ir": [
    "64-bit programs need a newer browser",
    "with pointers of 64 bits runs from Chrome 133",
  ],
  clingo: ["60 seconds and 1 GB of memory", "1 GB of memory, and 60 seconds"],
  minizinc: ["60 seconds and 2 GB of memory", "2 GB of memory, and 60 seconds"],
  smtlib: ["20 seconds for each check-sat", "`check-sat` that takes 20 seconds"],
  elpi: ["No files and no commands", "writes no files and runs no command"],
  agda: ["A file is checked whole, without steps", "checks a module whole"],
  rocq: ["MathComp needs a server", "There is no MathComp"],
};

/** The fact of a table, held against the language's entry. */
function written(table: Record<string, Written>, { id }: Language, entry: Entry) {
  const fact = table[id];
  if (!fact) return undefined;
  const [text, source] = fact;
  if (!entry.text.includes(source))
    throw new Error(
      `${id}: the languages' document no longer says "${source}". Check "${text}" (src/lib/language-facts.ts)`,
    );
  return text;
}

/** A size with the digits that Paidia writes on Run: from 10 MB on none after the point. */
const sizeOnRun = (megabytes: number) =>
  megabytes < 10 ? sizeOf(megabytes) : `${Math.round(megabytes)} MB`;

/** The size of a first Run, and what the editor adds to it. */
function downloadWords({ runMegabytes, editorMegabytes = 0 }: Language) {
  if (runMegabytes === undefined) return `${sizeOnRun(editorMegabytes)} for the editor`;
  return editorMegabytes < 0.02 * runMegabytes
    ? `${sizeOnRun(runMegabytes)} to run, the editor included`
    : `${sizeOnRun(runMegabytes)} to run, ${sizeOnRun(editorMegabytes)} more for the editor`;
}

const MOST = 7;

/** What the page of a language says of it, at most seven facts. */
export function factsOf(language: Language, entries: ReadonlyMap<string, Entry>) {
  const { id, name, engine, input, files } = language;
  const entry = entries.get(id);
  const editor = entries.get(EDITOR_AS[id] ?? id)?.lines.get("Editor");
  if (!entry || !editor) throw new Error(`the languages' document says nothing of ${id}`);
  const results = RESULTS[id];
  const tests = written(TESTS, language, entry);
  const session = written(SESSIONS, language, entry);
  if (language.tests !== (tests !== undefined) || language.session !== (session !== undefined))
    throw new Error(
      `${id}: the tests or the notebook cells of src/lib/language-facts.ts are not those of the document`,
    );
  const limit = written(LIMITS, language, entry);

  const facts: Fact[] = [
    { icon: "package", text: engineWords(id, name, engine, entry.version) },
    { icon: "download", text: downloadWords(language) },
    { icon: "wand-sparkles", text: editorWords(editor) },
  ];
  if (results) {
    const [icon, ...fact] = results;
    facts.push({ icon, text: written({ [id]: fact }, language, entry) ?? "" });
  }
  if (tests) facts.push({ icon: "list-checks", text: tests });
  if (session) facts.push({ icon: "notebook-pen", text: session });
  // Where there is room, what the symbols of the list say.
  const room = () => facts.length + (limit ? 1 : 0) < MOST;
  if (input && room()) facts.push({ icon: "keyboard", text: "Programs can read input" });
  if (files && room()) facts.push({ icon: "file-code", text: "Several files side by side" });
  if (limit) facts.push({ icon: "unplug", text: limit });
  return facts;
}

export interface Libraries {
  /** Those that the document names. */
  names: readonly string[];
  /** What a site can add and how, in sentences; the names are "these" in them. */
  text: string;
  /** The place in the languages' `docs/nix.md`. */
  anchor: string;
}

/**
 * The entry's line "Libraries", such as "[numpy and sympy](nix.md#python). A program installs one by
 * importing it.". All of them come with a build with Nix: the npm packages have none.
 */
export function librariesOf(entry: Entry | undefined): Libraries | undefined {
  const [, phrase, anchor, rest = ""] =
    /^\[(.+?)\]\(nix\.md#([\w-]+)\)(.*)$/.exec(entry?.lines.get("Libraries") ?? "") ?? [];
  if (!phrase || !anchor) return undefined;
  const listed = /such as (.+?)(?:, and |$)/.exec(phrase)?.[1] ?? phrase;
  const names = listed.split(/, | and /);
  // Names are one word each; other lines tell of kinds of packages.
  const named = names.every((name) => /^[\w.]+$/.test(name));
  const added = named ? phrase.replace(listed, "these") : phrase.replace(/, or none$/, "");
  const more = (rest || ".").replace("A program installs", "A program then installs");
  const text = `A site built with Nix can add ${added}${more}`.replaceAll("`", "");
  return { names: named ? names : [], text, anchor };
}
