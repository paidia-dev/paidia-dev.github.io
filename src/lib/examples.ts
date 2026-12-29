/**
 * The examples, in their groups, the most wanted first. Each has a page,
 * /examples/<slug>/, whose playground, source and hints are in
 * src/examples/<slug>.astro. `words` are what people may type to find it.
 */

export interface Example {
  slug: string;
  title: string;
  icon: string;
  /** What it is written in, for the lists. */
  language: string;
  words: string;
}

export interface ExampleGroup {
  title: string;
  /** The group's name in "More for …". */
  more: string;
  icon: string;
  examples: readonly Example[];
}

/** The page's address: the title in lower case, words joined by hyphens. */
export const slugOf = (title: string) =>
  title
    .toLowerCase()
    .replace(/'/g, "")
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-|-$/g, "");

const group = (
  title: string,
  more: string,
  icon: string,
  rows: readonly (readonly [title: string, icon: string, language: string, words: string])[],
): ExampleGroup => ({
  title,
  more,
  icon,
  examples: rows.map(([name, symbol, language, words]) => ({
    slug: slugOf(name),
    title: name,
    icon: symbol,
    language,
    words,
  })),
});

export const EXAMPLE_GROUPS: readonly ExampleGroup[] = [
  group("Teaching", "teaching", "graduation-cap", [
    [
      "An exercise that checks itself",
      "list-checks",
      "Python",
      "quiz test tests hint solution homework check grade",
    ],
    [
      "Coding challenges",
      "puzzle",
      "Python",
      "problems algorithms interview kata practice puzzles leetcode tests hints solution tabs",
    ],
    ["A gap to fill in", "text-cursor-input", "Python", "fixed code template part"],
    ["A notebook", "notebook-pen", "Python", "jupyter cells session colab"],
    ["Slides for a lecture", "presentation", "Python", "talk reveal"],
    ["Homework that is handed in", "upload", "Python", "submit students"],
    ["Work that is still there tomorrow", "save", "Python", "storage save localstorage remember"],
    ["A worksheet to print", "printer", "Python", "paper pdf"],
    ["The steps of a run", "footprints", "Python", "debugger trace visualize step variables list"],
    [
      "An experiment with settings",
      "flask-conical",
      "OpenQASM",
      "parameters seed inputs args fields shots noise quantum simulation",
    ],
  ]),
  group("Articles and blogs", "articles", "newspaper", [
    ["A program in an article", "file-text", "Python", "blog post run code snippet"],
    [
      "Words that point at code",
      "highlighter",
      "Python",
      "mark highlight lines explain annotate link",
    ],
    ["A chart", "chart-line", "R", "plot graph matplotlib histogram picture"],
    ["A result with a slider", "sliders-horizontal", "Logo", "range input interactive explorable"],
    ["Before and after", "git-compare", "JavaScript", "diff compare"],
    ["Something that moves", "clapperboard", "HTML", "animation css"],
    ["A program that asks", "message-square", "Python", "input prompt stdin"],
    ["Music with its score", "guitar", "AlphaTex", "sound audio notes guitar tab play"],
    [
      "A story with choices",
      "split",
      "Ink",
      "interactive fiction game newsgame training scenario branching",
    ],
    ["A chess game", "chess-knight", "Chess", "pgn board moves column club"],
    ["Code by somebody else", "shield-check", "Python", "comment ai llm answer untrusted foreign"],
  ]),
  group("Documentation", "documentation", "book-open", [
    ["Code blocks that run", "code-xml", "JavaScript", "markdown fence docs"],
    ["One example, several languages", "layers", "Python", "tabs switch"],
    ["Results before Run", "zap", "Python", "precompute static build output seo"],
    ["Your library in every example", "package", "Python", "setup prelude import"],
    [
      "A command line to try",
      "square-terminal",
      "Shell",
      "bash terminal grep pipe cli tutorial files",
    ],
    ["A page to try and share", "share-2", "TypeScript", "playground repl link permalink"],
    ["A diagram", "workflow", "Graphviz", "graph mermaid dot d2 flowchart architecture picture"],
  ]),
  group("Data and the web", "data and the web", "database", [
    ["Questions to a database", "table", "SQL", "sqlite query"],
    ["From a query to a chart", "chart-column", "SQL and R", "csv rows file data-from pipeline"],
    ["A web page beside its source", "app-window", "HTML", "css preview codepen live"],
    ["The reader's own file", "upload", "Python", "csv upload"],
  ]),
  group("Apps", "apps", "app-window", [
    ["An editor in your app", "blocks", "React", "component vue svelte state ide"],
    ["A button of your own", "square-play", "Python", "control custom"],
    ["Your own look", "palette", "Python", "theme colours dark css tokens styling"],
    ["Programs kept on your server", "server", "React", "save database backend"],
    ["Two people, one program", "users", "JavaScript", "collaboration yjs shared realtime"],
  ]),
  group("Special places", "special places", "globe", [
    ["On GitHub Pages", "globe", "HTML", "static host csp headers"],
    ["With no build", "cloud", "Python", "cdn jsdelivr script tag"],
    ["One file, no server", "file-down", "Python", "pack offline disk usb zip single html"],
    ["On somebody else's page", "frame", "JavaScript", "iframe embed notion lms moodle"],
    ["A heavy language", "download", "Haskell", "size megabytes lazy load"],
    ["In another language", "languages", "Python", "translation i18n japanese locale german"],
  ]),
  group("Languages and proofs", "languages and proofs", "braces", [
    ["Your own language", "wand-sparkles", "TypeScript", "interpreter compiler dsl lsp"],
    [
      "A demo for a paper",
      "scroll-text",
      "λ-calculus",
      "research researcher artifact pl type system semantics calculus experimental supplementary conference",
    ],
    ["What a compiler makes", "cpu", "LLVM IR", "assembly compiler explorer godbolt"],
    ["A proof, step by step", "sigma", "Rocq", "coq goals theorem"],
    ["A language on your server", "server", "Lean 4", "remote backend jail"],
  ]),
];

export const EXAMPLES = EXAMPLE_GROUPS.flatMap((entry) => entry.examples);
