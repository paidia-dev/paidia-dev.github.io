/**
 * Where a language's page leads: the language's own site, and the project that runs it here where that
 * is another one. The build holds nothing of it against the web: look at an address when you change it.
 */
export interface Link {
  text: string;
  url: string;
}

/** The project that runs a language here. */
export interface Engine extends Link {
  /** What joins it to the version, which does not name it: "Rust 1.101.0, checked by rust-analyzer". */
  joined?: string;
}

/** The language's homepage; where it has none of its own, the best page on it. */
export const HOMES: Record<string, string | Link> = {
  abella: "https://abella-prover.org/",
  agda: "https://wiki.portal.chalmers.se/agda/pmwiki.php",
  arm64: {
    text: "The A64 instruction set",
    url: "https://support.arm.com/documentation/ddi0602/latest/",
  },
  bqn: "https://mlochbaum.github.io/BQN/",
  c: { text: "The C language", url: "https://www.c-language.org/" },
  cpp: { text: "The C++ Foundation", url: "https://isocpp.org/" },
  csharp: "https://dotnet.microsoft.com/languages/csharp",
  clingo: "https://potassco.org/clingo/",
  clojurescript: "https://clojurescript.org/",
  "common-lisp": { text: "Common-Lisp.net", url: "https://common-lisp.net/" },
  css: { text: "CSS on MDN", url: "https://developer.mozilla.org/docs/Web/CSS" },
  dart: "https://dart.dev/",
  effekt: "https://effekt-lang.org/",
  egglog: "https://egraphs-good.github.io/egglog/",
  elixir: "https://elixir-lang.org/",
  elpi: "https://lpcic.github.io/elpi/",
  erlang: "https://www.erlang.org/",
  fsharp: "https://fsharp.org/",
  forth: { text: "The Forth standard", url: "https://forth-standard.org/" },
  fortran: "https://fortran-lang.org/",
  gleam: "https://gleam.run/",
  go: "https://go.dev/",
  haskell: "https://www.haskell.org/",
  html: { text: "HTML on MDN", url: "https://developer.mozilla.org/docs/Web/HTML" },
  idris2: "https://idris-lang.org/",
  java: "https://dev.java/",
  javascript: {
    text: "JavaScript on MDN",
    url: "https://developer.mozilla.org/docs/Web/JavaScript",
  },
  jq: "https://jqlang.org/",
  koka: "https://koka-lang.github.io/koka/doc/index.html",
  lean: "https://lean-lang.org/",
  "llvm-ir": { text: "The LLVM language reference", url: "https://llvm.org/docs/LangRef.html" },
  logo: { text: "The Logo Foundation", url: "https://el.media.mit.edu/logo-foundation/" },
  lua: "https://www.lua.org/",
  minizinc: "https://www.minizinc.org/",
  nix: "https://nixos.org/",
  ocaml: "https://ocaml.org/",
  oxcaml: "https://oxcaml.org/",
  php: "https://www.php.net/",
  python: "https://www.python.org/",
  r: "https://www.r-project.org/",
  riscv: { text: "The RISC-V specifications", url: "https://docs.riscv.org/" },
  rocq: "https://rocq-prover.org/",
  "rocq-server": "https://rocq-prover.org/",
  ruby: "https://www.ruby-lang.org/",
  rust: "https://rust-lang.org/",
  rzk: "https://rzk-lang.github.io/rzk/",
  scala: "https://www.scala-lang.org/",
  scheme: "https://www.scheme.org/",
  smtlib: "https://smt-lib.org/",
  sml: { text: "The Standard ML family", url: "https://smlfamily.github.io/" },
  twelf: "https://twelf.org/",
  typescript: "https://www.typescriptlang.org/",
  typst: "https://typst.app/",
  uiua: "https://www.uiua.org/",
  wat: "https://webassembly.org/",
  "x86-64-gas": { text: "The manual of GNU as", url: "https://sourceware.org/binutils/docs/as/" },
  "x86-64": { text: "NASM's homepage", url: "https://www.nasm.us/" },
  zig: "https://ziglang.org/",
};

export const ENGINES: Record<string, readonly Engine[]> = {
  arm64: [
    { text: "LLVM", url: "https://llvm.org/" },
    { text: "ASim", url: "https://github.com/computation-structures/asim" },
  ],
  bqn: [{ text: "CBQN", url: "https://github.com/dzaima/CBQN" }],
  c: [{ text: "clang", url: "https://clang.llvm.org/" }],
  cpp: [{ text: "clang", url: "https://clang.llvm.org/" }],
  csharp: [{ text: ".NET", url: "https://dotnet.microsoft.com/" }],
  calculus: [{ text: "deduxit", url: "https://deduxit.github.io/" }],
  logic: [{ text: "deduxit", url: "https://deduxit.github.io/" }],
  "linear-logic": [{ text: "deduxit", url: "https://deduxit.github.io/" }],
  "modal-logic": [{ text: "deduxit", url: "https://deduxit.github.io/" }],
  lambda: [{ text: "deduxit", url: "https://deduxit.github.io/" }],
  "common-lisp": [{ text: "ECL", url: "https://ecl.common-lisp.dev/" }],
  elixir: [{ text: "Popcorn", url: "https://popcorn.swmansion.com/", joined: "on" }],
  erlang: [
    { text: "Popcorn", url: "https://popcorn.swmansion.com/", joined: "on" },
    { text: "AtomVM", url: "https://atomvm.org/", joined: "or on" },
  ],
  fsharp: [{ text: ".NET", url: "https://dotnet.microsoft.com/" }],
  forth: [{ text: "Gforth", url: "https://gforth.org/" }],
  fortran: [{ text: "LLVM", url: "https://flang.llvm.org/" }],
  haskell: [{ text: "GHC", url: "https://www.haskell.org/ghc/" }],
  java: [
    { text: "javac", url: "https://github.com/konsoletyper/teavm-javac" },
    { text: "TeaVM", url: "https://teavm.org/" },
  ],
  logo: [{ text: "jslogo", url: "https://github.com/inexorabletash/jslogo" }],
  mips: [{ text: "MARS", url: "https://github.com/Specy/mars" }],
  prolog: [{ text: "SWI-Prolog", url: "https://www.swi-prolog.org/" }],
  python: [{ text: "Pyodide", url: "https://pyodide.org/" }],
  riscv: [{ text: "RARS", url: "https://github.com/Specy/rars" }],
  rocq: [{ text: "coq-lsp", url: "https://github.com/rocq-community/rocq-lsp" }],
  rust: [{ text: "rust-analyzer", url: "https://rust-analyzer.github.io/", joined: "checked by" }],
  scala: [{ text: "Scala.js", url: "https://www.scala-js.org/" }],
  scheme: [{ text: "Chibi-Scheme", url: "https://github.com/ashinn/chibi-scheme" }],
  shell: [
    { text: "Bashkit", url: "https://bashkit.sh/" },
    { text: "ShellCheck", url: "https://www.shellcheck.net/", joined: "checked by" },
  ],
  smtlib: [{ text: "Z3", url: "https://github.com/Z3Prover/z3" }],
  sql: [{ text: "SQLite", url: "https://sqlite.org/" }],
  sml: [{ text: "SOSML", url: "https://sosml.org/" }],
  "x86-64-gas": [
    { text: "LLVM", url: "https://llvm.org/" },
    { text: "Blink", url: "https://github.com/jart/blink" },
  ],
  "x86-64": [{ text: "Blink", url: "https://github.com/jart/blink" }],
};
