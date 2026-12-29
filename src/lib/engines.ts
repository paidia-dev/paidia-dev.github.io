/**
 * The engines of a language that has several, for the cards on its page (components/Engines.astro;
 * docs/stack-spec.md, 5.18). Most are builds of one package, of which a reader's browser takes the first
 * that it can run; Rocq has a second package, for a server, and MiniZinc four solvers in one build.
 *
 * What a build needs and loads comes from the package (variants.ts). The words are written by hand, each
 * with the words of the languages' document that say it, as in language-facts.ts: the build of the site
 * fails once the document, or the number of builds, is another.
 */
import { type Entry, sizeOnRun, type Written, written } from "./language-facts.ts";
import type { Variant } from "./variants.ts";

/** What choosing the engine does to the playground above: another build, other arguments, or a recording. */
export type Choice = { variant: string } | { argv: string } | { recorded: string };

/** A line of a card. `is` stands for what is other here and no better, `cannot` for what is missing. */
export interface Line {
  kind: "where" | "loads" | "is" | "can" | "cannot";
  text: string;
}

export interface Engine {
  name: string;
  text: string;
  lines: readonly Line[];
  /** What the visitor's browser must have, of the names that lib/ui/engines.ts knows. */
  needs: readonly string[];
  choice: Choice | undefined;
}

interface Words {
  name: string;
  text: Written;
  is?: readonly Written[];
  can?: readonly Written[];
  cannot?: readonly Written[];
  /** Where it runs, when the features that it needs do not say it. */
  where?: Written;
  loads?: Written;
  /** The recorded result to show, for one that this site cannot run (scripts/record.ts). */
  recorded?: string;
  argv?: string;
  /** The entry of the document that says it, when it is not the language's own. */
  entry?: string;
}

const CLANG: readonly Words[] = [
  {
    name: "With clangd",
    text: ["LLVM's language server checks the code as you type", "clangd, LLVM's language server"],
    can: [
      ["Definitions, renaming, formatting", "definitions, references, rename and formatting"],
      ["A program can wait for your input", "can also wait for a line from the reader, with"],
    ],
  },
  {
    name: "clang alone",
    text: ["The compiler checks the code itself", "Without JSPI it is clang"],
    can: [
      ["Errors, help on hover, completion", "quick fixes, hover, completion and signature help"],
    ],
    cannot: [["Input is given before a run", "can also wait for a line from the reader, with"]],
  },
];

/** The two builds of a program written in OCaml, where they do the same. */
const twice = (name: string, source: string): readonly Words[] => [
  { name: "WebAssembly", text: [`${name} as WebAssembly`, source] },
  { name: "JavaScript", text: [`The same ${name}, for older browsers`, source] },
];

/** One of MiniZinc's solvers, chosen by an argument. The document only names them. */
const solver = (name: string, argv: string, text: string, can: string, cannot?: string): Words => {
  const said = (words: string): Written => [words, "Gecode, Chuffed, HiGHS and Cbc"];
  return {
    name,
    argv,
    text: said(text),
    can: [said(can)],
    ...(cannot ? { cannot: [said(cannot)] } : {}),
  };
};

const ENGINES: Record<string, readonly Words[]> = {
  ocaml: [
    {
      name: "WebAssembly",
      text: ["The faster one", "OCaml's toplevel, compiled to WebAssembly"],
      is: [["Whole numbers of 31 bits", "an `int` has 31 bits"]],
    },
    {
      name: "JavaScript",
      text: ["The same OCaml, for older browsers", "to JavaScript for a browser without"],
      is: [["Whole numbers of 32 bits", "(32 in the JavaScript build)"]],
    },
  ],
  oxcaml: twice("OxCaml", "the JavaScript build is 6.0 MB"),
  abella: twice("Abella", "Abella, a proof assistant"),
  elpi: twice("Elpi", "Elpi, a λProlog"),
  erlang: [
    {
      name: "BEAM",
      text: ["Erlang's own virtual machine", "the BEAM, OTP's own virtual machine"],
      where: [
        "Chrome and Edge, others on an isolated page",
        "In Chrome and Edge, and on a page that your site isolates",
      ],
      can: [["All of Erlang's standard library", "OTP's own compiler and standard library"]],
      recorded: "erlang.beam",
    },
    {
      name: "AtomVM",
      text: ["A smaller virtual machine", "they run on AtomVM, a smaller one"],
      cannot: [
        ["No regular expressions or files", "AtomVM lacks regular expressions"],
        ["No integers of more than 256 bits", "integers of more than 256 bits"],
        ["Long programs start slowly", "a program of 100 lines takes several seconds to start"],
      ],
    },
  ],
  c: CLANG,
  cpp: CLANG.map((words) => ({ ...words, entry: "c" })),
  typescript: [
    {
      name: "TypeScript's server",
      text: ["The language server of TypeScript itself", "TypeScript's own language server"],
      can: [
        ["Errors, completion, help on hover", "hover, completion, signature help"],
        ["Renaming, formatting, quick fixes", "rename, references, formatting and code actions"],
      ],
    },
    {
      name: "The compiler alone",
      text: ["The same errors, with a smaller editor", "Without JSPI there are errors"],
      can: [["Errors, completion, help on hover", "errors, completion, hover and inlay hints"]],
      cannot: [["No renaming or formatting", "Without JSPI there are errors"]],
    },
  ],
  rocq: [
    {
      name: "In the browser",
      text: [
        "Rocq with its Standard Library",
        "with its Standard Library, in the WebAssembly build",
      ],
      cannot: [["No MathComp", "There is no MathComp"]],
    },
    {
      name: "On your server",
      text: ["The newest Rocq, with MathComp", "the Mathematical Components library 2.6.0"],
      where: [
        "Every browser, with a server of yours",
        "It runs on a server that your site operates",
      ],
      loads: ["Nothing to load", "none for the engine"],
      can: [["Libraries with OCaml plugins", "those with OCaml plugins too"]],
      recorded: "rocq.server",
      entry: "rocq-server",
    },
  ],
  minizinc: [
    solver("Gecode", "", "Tries values, and rules out others. The default", "Lists every solution"),
    solver("Chuffed", "--solver chuffed", "Learns from each dead end", "Lists every solution"),
    solver(
      "HiGHS",
      "--solver highs",
      "For linear models",
      "Fractions too",
      "Gives one best solution",
    ),
    solver(
      "Cbc",
      "--solver cbc",
      "For linear models, from COIN-OR",
      "Fractions too",
      "Gives one best solution",
    ),
  ],
};

/** The browsers that have a feature of WebAssembly, by the newest feature that a build needs. */
const BROWSERS: readonly (readonly [need: string, browsers: string])[] = [
  ["jspi", "Chrome and Edge\u00a0137, Firefox\u00a0153, Safari\u00a027"],
  ["exnref", "Chrome and Edge\u00a0137, Firefox\u00a0131, Safari\u00a018.4"],
  ["tail-calls", "Chrome and Edge\u00a0119, Firefox\u00a0121, Safari\u00a018.2"],
];

/** The engines of a language, in the order in which a browser tries them; none where there is one alone. */
export function enginesOf(
  { id, live }: { id: string; live: boolean },
  variants: readonly Variant[],
  entries: ReadonlyMap<string, Entry>,
): readonly Engine[] {
  const all = ENGINES[id];
  // A second build that cannot wait for a line, and is the same otherwise, is no other engine.
  const differ = variants.some(
    ({ lacks, runtime, runMegabytes }) =>
      lacks.length > 0 ||
      runtime !== variants[0]?.runtime ||
      runMegabytes !== variants[0].runMegabytes,
  );
  if (!all) {
    if (differ) throw new Error(`${id}: its builds have no words in src/lib/engines.ts`);
    return [];
  }
  const builds = all.filter(({ argv, entry }) => argv === undefined && entry !== "rocq-server");
  if (builds.length > 0 && builds.length !== variants.length)
    throw new Error(`${id}: ${variants.length} builds, ${builds.length} in src/lib/engines.ts`);

  return all.map((words, n): Engine => {
    const { name, recorded, argv } = words;
    const from = words.entry ?? id;
    const entry = entries.get(from);
    if (!entry) throw new Error(`the languages' document says nothing of ${from}`);
    const say = (fact: Written) => written(fact, id, entry, "src/lib/engines.ts");
    const lines = (kind: Line["kind"], facts: readonly (Written | undefined)[] = []) =>
      facts.flatMap((fact) => (fact ? [{ kind, text: say(fact) }] : []));
    const build = words.loads || argv !== undefined ? undefined : variants[n];
    const needs = build?.needs ?? [];
    const where =
      BROWSERS.find(([need]) => needs.includes(need))?.[1].concat(" or newer") ??
      "Every current browser";
    return {
      name,
      text: say(words.text),
      needs: recorded ? [] : needs,
      lines: [
        ...(words.where ? lines("where", [words.where]) : []),
        ...(build && !words.where ? [{ kind: "where" as const, text: where }] : []),
        ...(build ? [{ kind: "loads" as const, text: sizeWords(build) }] : []),
        ...lines("loads", [words.loads]),
        ...lines("is", words.is),
        ...lines("can", words.can),
        ...lines("cannot", words.cannot),
      ],
      choice: recorded
        ? { recorded }
        : !live
          ? undefined
          : argv === undefined
            ? { variant: String(n) }
            : { argv },
    };
  });
}

const sizeWords = ({ runMegabytes, editorMegabytes }: Variant) =>
  `${sizeOnRun(runMegabytes + editorMegabytes)} with the editor`;

/** What the page says above the cards. */
export const introOf = (engines: readonly Engine[]): string => {
  const [first] = engines;
  if (!first?.choice) return "A reader's browser takes the first that it can run.";
  if ("argv" in first.choice || engines.some(({ name }) => name === "On your server"))
    return "You choose one for your readers.";
  return "A reader's browser takes the first that it can run.";
};

/** Why a recorded engine does not run here, on its page. */
export const WHY_RECORDED: Record<string, string> = {
  "erlang.beam": "The BEAM needs headers that GitHub Pages does not send.",
  "rocq.server": "It was made on a server, which this site does not have.",
};
