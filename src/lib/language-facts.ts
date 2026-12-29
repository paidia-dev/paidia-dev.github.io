/**
 * What a language's page says of it beside its outputs (outputs.ts): up to seven facts, and the libraries a
 * site can add. Both come from the language's entry in the languages'
 * document (`docs/languages.md`), a list of lines such as "- **Editor:** …".
 * What has a fixed form is read from there. The rest is written by hand in the
 * tables below, each fact with the words of the entry that say it: the build
 * fails once the entry says something else.
 */
import { type Language, sizeOf } from "./languages.ts";
import { ENGINES, HOMES, type Link } from "./links.ts";

export interface Fact {
  icon: string;
  words: readonly (string | Link)[];
}

/** A fact written by hand, and the words of the language's entry that it rests on. */
export type Written = readonly [text: string, source: string];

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
const BY_ENGINE = new Set([
  "python",
  "python-manim",
  "c",
  "cpp",
  "glsl",
  "java",
  "scala",
  "typescript",
]);

/** What runs it, with a version. */
export function engineWords(id: string, name: string, engine: string, version: string): string {
  if (BY_ENGINE.has(id)) return engine;
  if (engine.startsWith("The browser")) return "The browser's own engine";
  if (/^\D/.test(version)) return version;
  return `${name}${/\d$/.test(name) ? ", version" : ""} ${version}`;
}

/** The same, with a link on each project that is not the language's own (links.ts). */
export function engineLinks(id: string, words: string): readonly (string | Link)[] {
  const parts: (string | Link)[] = [words];
  for (const { joined, ...link } of ENGINES[id] ?? []) {
    if (joined) {
      parts.push(`, ${joined} `, link);
      continue;
    }
    const place = parts.findIndex((part) => typeof part === "string" && part.includes(link.text));
    const part = parts[place];
    if (typeof part !== "string")
      throw new Error(`${id}: "${words}" does not name ${link.text} (src/lib/links.ts)`);
    const start = part.indexOf(link.text);
    const around = [part.slice(0, start), link, part.slice(start + link.text.length)];
    parts.splice(place, 1, ...around.filter((piece) => piece !== ""));
  }
  return parts;
}

function homeOf({ id, name }: Language): Link | undefined {
  const home = HOMES[id];
  return typeof home === "string"
    ? { text: `${name.replace(/ \d$/, "")}'s homepage`, url: home }
    : home;
}

/** The entries whose "Editor" only refers to that of another language. */
const EDITOR_AS: Record<string, string> = {
  cpp: "c",
  oxcaml: "ocaml",
  "python-manim": "python",
  "x86-64-gas": "x86-64",
};

/** How an exercise's tests are written. */
const TESTS: Record<string, Written> = {
  python: ["Tests with assert or unittest", "with `assert`, or the methods of a `unittest"],
  "python-manim": ["Tests with assert or unittest", "**Tests:** as for Python"],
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
  alphatex: ["An exercise is a score to match", "the tests are a score too"],
  cedar: ["Tests are requests to allow or deny", "the `decision`, `allow` or `deny`"],
  english: ["An exercise is a text to correct", "when Harper finds nothing more in theirs"],
  "latex-math": ["An exercise is a formula to match", "has to be in the reader's text, and two"],
  messageformat: ["Tests of the texts that come out", "a line for each text that has to come"],
  openqasm: ["Tests compare the quantum states", "which the reader's must match up to"],
  qsharp: ["Tests with Q#'s @Test()", "operations with `@Test()`"],
  smiles: ["An exercise is a molecule to write", "has to be in the reader's text, however"],
  sparql: ["Tests compare the answers", "a query with the right answers"],
};

/** What the cells of a notebook share. */
const SESSIONS: Record<string, Written> = {
  python: ["Notebook cells keep names, files and imports", "keeps names, imports, files"],
  "python-manim": [
    "A notebook cell shows the scenes it defines",
    "A cell shows the scenes that it defines",
  ],
  ocaml: ["Notebook cells keep definitions and files", "keeps definitions, the toplevel's"],
  oxcaml: ["Notebook cells keep definitions and files", "**Session:** as for OCaml"],
};

/** The limit that most readers meet first. */
const LIMITS: Record<string, Written> = {
  python: ["No threads, processes or network", "no threads, processes, network"],
  "python-manim": ["Needs WebGPU, which not every browser has", "it is drawn by WebGPU"],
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
  alphatex: ["A small set of instruments", "The instruments are a small set for phones"],
  beancount: ["One file, and no plugins in Python", "those written in Python do not"],
  catala: ["One law in one file, in English", "The law is one file: no `Include`"],
  cedar: ["No templates", "no templates, which are policies with"],
  chess: ["Nothing says which move is best", "nothing says which move is best"],
  d2: ["No icons or images from the web", "icons and images from the web are not loaded"],
  dbml: ["No SQL for SQLite", "DBML has no exporter for SQLite"],
  dot: ["Images from files are not drawn", "Images from files are not drawn"],
  glsl: ["No textures, sound or vertex shaders", "no sound, no vertex shader"],
  english: ["Finds many mistakes, not all", "Harper finds many mistakes, not all"],
  "github-actions": ["Nothing of a workflow runs", "Nothing of it runs: no job starts"],
  "go-game": ["No score is counted", "no score is counted"],
  ink: ["After an edit the story starts again", "after an edit the reader runs it again"],
  "latex-math": ["Formulas alone, no documents", "none of LaTeX's documents, packages"],
  messageformat: ["Only the functions of the standard", "the functions of the standard only"],
  openqasm: ["About 22 qubits at the most", "22 are about the most"],
  qsharp: ["About 22 qubits at the most", "**Limits:** a simulator, as for OpenQASM"],
  smiles: ["No reactions and no shapes in 3D", "no reactions, no shapes in three dimensions"],
  sparql: ["No network, so no public endpoint", "no public endpoint such as Wikidata's"],
};

/** The fact's text, held against the language's entry; `file` is where it is written. */
export function written([text, source]: Written, id: string, entry: Entry, file: string): string {
  if (!entry.text.includes(source))
    throw new Error(
      `${id}: the languages' document no longer says "${source}". Check "${text}" (${file})`,
    );
  return text;
}

/** A size with the digits that Paidia writes on Run: from 10 MB on none after the point. */
export const sizeOnRun = (megabytes: number) =>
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
  const said = (fact: Written | undefined) =>
    fact && written(fact, id, entry, "src/lib/language-facts.ts");
  const tests = said(TESTS[id]);
  const session = said(SESSIONS[id]);
  if (language.tests !== (tests !== undefined) || language.session !== (session !== undefined))
    throw new Error(
      `${id}: the tests or the notebook cells of src/lib/language-facts.ts are not those of the document`,
    );
  const limit = said(LIMITS[id]);

  const home = homeOf(language);
  const facts: Fact[] = [
    ...(home ? [{ icon: "house", words: [home] }] : []),
    { icon: "package", words: engineLinks(id, engineWords(id, name, engine, entry.version)) },
    { icon: "download", words: [downloadWords(language)] },
    { icon: "wand-sparkles", words: [editorWords(editor)] },
  ];
  if (tests) facts.push({ icon: "list-checks", words: [tests] });
  if (session) facts.push({ icon: "notebook-pen", words: [session] });
  // Where there is room, what the symbols of the list say.
  const room = () => facts.length + (limit ? 1 : 0) < MOST;
  // A build that can stop a program until the reader types, before one that cannot.
  const [first, ...others] = language.variants;
  const newer = first?.asks && others.some(({ asks }) => !asks);
  const reads = newer ? "Programs can ask for input in newer browsers" : "Programs can read input";
  if (input && room()) facts.push({ icon: "keyboard", words: [reads] });
  if (files && room()) facts.push({ icon: "file-code", words: ["Several files side by side"] });
  if (limit) facts.push({ icon: "unplug", words: [limit] });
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
