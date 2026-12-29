/**
 * The outputs of each language, for its page: the words on each tab, with what the tab shows. The
 * titles are the package's own (`outputsOf`, or the recorded ones of `RECORDED`). What each shows is
 * written here, and the build fails for an output that has no words, or for words of an output that
 * is not there.
 */
import { type Language, RECORDED } from "./languages.ts";
import { type Output, outputsOf, TESTS } from "./playgrounds.ts";

/** What an output shows, by its id: for every language with an output of that id. */
const SHARED: Record<string, string> = {
  run: "What the program prints",
  registers: "Each register at the end",
  memory: "What the program wrote to memory",
  steps: "The registers, the stack and the memory after each instruction",
  diagram: "The registers, the stack and the memory, drawn at each step",
  layout: "Each struct and class, byte by byte, with its padding",
  listing: "The machine code beside each line",
  drawing: "The proof as a picture to save",
  export: "The proof in LaTeX and Typst",
  bytecode: "The bytecode, linked to the lines",
  tree: "The program as it was parsed",
  wasm: "The WebAssembly that the program becomes",
  "llvm-ir": "The LLVM IR that the program becomes",
  il: "The program in .NET's intermediate language",
};

const QUANTUM = {
  run: "How often each result came in 100 runs",
  circuit: "The circuit, drawn",
  steps: "The quantum state after each statement",
};

const VARIABLES = "The variables after each statement";

/** The same for one language, before those above. */
const OF: Record<string, Record<string, string>> = {
  abella: {
    goals: "What is left to prove after each step",
    run: "The answers to Query and Show",
    theorems: "Each theorem, and whether it is proved",
  },
  agda: {
    run: "Errors, and the holes that are left",
    goals: "The goal and the context at a hole",
    normalise: "The normal form of an expression",
  },
  alphatex: {
    music: "The sound as a wave, and the sheet music, each note marked as it sounds",
    files: "The piece as MIDI and for Guitar Pro",
  },
  beancount: {
    balances: "Each account, and what is in it",
    expenses: "The expenses, as bars",
    journal: "The entries of the account at the cursor",
    query: "The answers to the ledger's queries",
  },
  bqn: { explain: "How each statement is read, as a drawing" },
  c: {
    compile: "The warnings and errors of clang",
    preprocessed: "The source after the preprocessor",
  },
  calculus: {
    run: "Whether the rules derive the conclusion",
    proof: "The proof as a tree",
    steps: "A proof that readers build themselves",
    fitch: "The proof in Fitch's form",
  },
  catala: {
    result: "What each case gives",
    why: "The article behind each value",
  },
  cedar: {
    decisions: "Which requests are allowed, and by which policy",
    policies: "What each policy can be about",
    entities: "The users and things, drawn",
  },
  chess: {
    position: "The board after the move at the cursor",
    game: "The game, move by move",
    moves: "Each move in words",
  },
  clingo: {
    run: "What clingo prints",
    answers: "Each answer set as a table",
    graph: "Each answer set, drawn as a graph",
    optimization: "Each better answer, up to the best",
    statistics: "How the solver got there",
    ground: "The program without variables",
  },
  "common-lisp": {
    expand: "What the macro at the cursor becomes",
    bytecode: "The bytecode of the function at the cursor",
  },
  cpp: {
    compile: "The warnings and errors of clang",
    preprocessed: "The source after the preprocessor",
  },
  css: { page: "The page, drawn as readers type" },
  d2: { drawing: "The diagram, drawn as readers type" },
  dbml: {
    schema: "The tables, drawn as readers type",
    sql: "The SQL that creates the tables",
  },
  dot: { drawing: "The graph, drawn as readers type" },
  egglog: { graph: "The e-graph, drawn" },
  elixir: { quoted: "The program's syntax tree" },
  elpi: { run: "The answers to each query, as a table" },
  english: {
    corrections: "What to write instead, and why",
    corrected: "The text with the first suggestions",
  },
  erlang: {
    core: "The program in Core Erlang",
    beam: "The program in BEAM assembly",
  },
  forth: {
    run: "What the program prints, and the stacks it leaves",
    diagram: "The stacks and the arrays, drawn after each word",
    steps: "The stacks and the variables after each word",
  },
  fortran: { hlfir: "The compiler's own form of the program" },
  fsharp: { types: "The type of each definition" },
  gleam: {
    javascript: "The JavaScript that Gleam makes",
    erlang: "The Erlang that Gleam makes",
  },
  "github-actions": {
    jobs: "The jobs, by what each one needs",
    triggers: "When the workflow runs, in words",
    expressions: "The value of each expression",
  },
  go: {
    assembly: "The compiler's assembly, linked to the lines",
    optimizer: "What was inlined, and what is on the heap",
  },
  glsl: {
    run: "The picture, which moves",
    translated: "The same shader in HLSL, Metal or SPIR-V",
  },
  "go-game": {
    position: "The board after the move at the cursor",
    game: "The game, move by move",
    moves: "Each move as a row",
  },
  haskell: { compile: "The warnings and errors of GHC" },
  html: {
    page: "The page, drawn as readers type",
    tree: "What the browser made of the text",
  },
  idris2: {
    holes: "The goal and the context of each hole",
    type: "The type of what is selected",
    value: "The value of what is selected",
    javascript: "The JavaScript that Idris makes",
  },
  ink: {
    story: "The story, to play",
    map: "Which part leads to which",
  },
  koka: { compile: "The warnings and errors of the compiler" },
  lambda: {
    run: "The normal form and the type, or the terms of a type",
    countermodel: "Why no term has the type",
    steps: "Each step to the normal form",
    derivation: "The type derivation as a tree",
    drawing: "The derivation as a picture to save",
    export: "The derivation in LaTeX and Typst",
  },
  "latex-math": {
    formula: "The formulas, drawn",
    spoken: "The formulas as a screen reader says them",
    braille: "The formulas in Braille",
  },
  "linear-logic": {
    run: "Whether it can be proved",
    proof: "The proof as a tree",
    steps: "A proof that readers build themselves",
    net: "The proof as a proof net",
    term: "The proof as a λ-term",
    export: "The proof in LaTeX, Typst and plain text",
  },
  "llvm-ir": {
    interpreter: "Each instruction that ran, with its result",
    passes: "The code after passes of your choice",
    optimized: "The code after -O2",
    graph: "The control flow of each function, drawn",
    diagram: "The values and the memory, drawn at each step",
    steps: "The values and the memory after each instruction",
  },
  logic: {
    run: "Whether it is valid",
    proof: "The proof as a tree",
    countermodel: "Where it is false, if it is not valid",
    steps: "A proof that readers build themselves",
    table: "True or false, for all values of the atoms",
    tableau: "The search for a case where it is false",
    export: "The proof in LaTeX, Typst and plain text",
  },
  logo: { run: "The turtle's drawing, and what the program prints" },
  messageformat: {
    message: "The message, and which variant it is",
    forms: "The message for many numbers and languages",
  },
  minizinc: {
    run: "What MiniZinc prints",
    solution: "Each solution as a table",
    drawing: "What the model draws",
    optimization: "Each better solution, up to the best",
    statistics: "How the solver got there",
    flatzinc: "The model as the solver gets it",
  },
  "modal-logic": {
    run: "Whether it is valid",
    proof: "The proof as a tree",
    countermodel: "Where it is false, if it is not valid",
    drawing: "The proof or the countermodel as a picture to save",
  },
  nix: {
    run: "The value of the expression",
    json: "The value as JSON",
    derivations: "What Nix would build, and which derivation needs which",
    parsed: "The expression as Nix reads it",
  },
  ocaml: { run: "The type and value of each definition, and what is printed" },
  openqasm: QUANTUM,
  oxcaml: { run: "The type and value of each definition, and what is printed" },
  php: { run: "What the program prints, web pages as pages" },
  prolog: {
    run: "The answers to each query, as a table or as trees",
    proof: "Why an answer holds, as a tree",
  },
  lua: { diagram: "The variables and the lists, drawn at each step", steps: VARIABLES },
  python: {
    run: "What the program prints, its charts and drawings",
    diagram: "The variables and the lists, drawn at each step",
    steps: VARIABLES,
  },
  "python-manim": {
    run: "Each scene as an animation, and what the program prints",
    diagram: "The variables and the lists, drawn at each step",
    steps: VARIABLES,
  },
  qsharp: QUANTUM,
  r: { run: "What the program prints, and its plots" },
  rocq: {
    goals: "What is left to prove after each step",
    run: "The answers to Compute, Check and Print",
  },
  ruby: {
    types: "The types that TypeProf infers",
    diagram: "The variables and the arrays, drawn at each step",
    steps: VARIABLES,
  },
  rust: { expand: "What the macro at the cursor becomes" },
  rzk: {
    run: "Errors, and the holes that are left",
    goals: "The goal and the context at a hole",
    diagrams: "The shapes of the definitions, drawn",
  },
  scheme: {
    run: "What the program prints, and the value of each expression",
    expand: "What the macro at the cursor becomes",
  },
  shell: {
    run: "What the script prints, and the files it leaves",
    check: "What to improve in the script",
  },
  smiles: {
    structure: "The structural formula of each molecule",
    properties: "The molecules side by side, with their numbers",
  },
  sml: { types: "The type of each declaration" },
  smtlib: {
    run: "The answer to each command",
    model: "Values that satisfy the assertions",
    core: "The assertions that exclude each other",
    proof: "Why nothing satisfies them",
  },
  sparql: {
    run: "The answers, as a table or a graph",
    data: "The graph that is asked, drawn",
  },
  sql: {
    run: "The result of each query, as a table",
    schema: "The tables, their columns, and the keys that join them",
  },
  twelf: {
    run: "Each declaration with its full type",
    answers: "The answers to the queries",
    theorems: "What Twelf proved of the relations",
  },
  typescript: { js: "The JavaScript that the program becomes" },
  typst: {
    run: "The pages, drawn as readers type",
    text: "The words alone",
    outline: "The headings",
  },
  uiua: { run: "The values that are left, images as pictures" },
  wat: {
    run: "What each exported function returns",
    binary: "Each byte, linked to the text",
  },
  zig: {
    air: "The typed form inside the compiler",
    zir: "The untyped form before it",
  },
};

export interface Shown extends Output {
  text: string;
}

/** The outputs on a language's page, each with what it shows; that of the tests is not among them. */
export function shownOf({ id }: Language): readonly Shown[] {
  const outputs = (RECORDED[id]?.outputs ?? outputsOf(id)).filter(({ title }) => title !== TESTS);
  const own = OF[id] ?? {};
  const unknown = Object.keys(own).filter((name) => !outputs.some((output) => output.id === name));
  if (unknown.length > 0)
    throw new Error(`${id} has no output ${unknown.join(", ")}: src/lib/outputs.ts`);
  return outputs.map((output) => {
    const text = own[output.id] ?? SHARED[output.id];
    if (!text)
      throw new Error(`${id}: nothing says what "${output.title}" shows: src/lib/outputs.ts`);
    return { ...output, text };
  });
}
