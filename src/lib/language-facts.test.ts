// What is read from the lines of the languages' document. The build itself holds
// the facts written by hand against it.
import { expect, test } from "vitest";
import { editorWords, engineLinks, engineWords, entriesOf, librariesOf } from "./language-facts.ts";

const DOCUMENT = `Words before the entries.

<a id="python"></a>
### Python

\`python\` · 3.14

CPython, built by Pyodide.

- **Editor:** errors, types on hover, completion, renaming and
  formatting.
- **Libraries:** [numpy and sympy](nix.md#python). A program installs one by importing
  it.

<a id="r"></a>
### R

\`r\` · 4.6.2

- **Libraries:** [CRAN's packages, such as dplyr and MASS, and your own](nix.md#r).

<a id="zig"></a>
### Zig

\`zig\` · 0.17.1

- **Libraries:** [packages with a \`build.zig\`, and code of your own](nix.md#zig).

<a id="jq"></a>
### jq

\`jq\` · 1.8.2

- **Editor:** errors.
`;

test("an entry has its version, and each line in one piece", () => {
  const entries = entriesOf(DOCUMENT);
  expect([...entries.keys()]).toEqual(["python", "r", "zig", "jq"]);
  expect(entries.get("python")?.version).toBe("3.14");
  expect(entries.get("python")?.lines.get("Editor")).toBe(
    "errors, types on hover, completion, renaming and formatting.",
  );
});

test("the libraries are names and a sentence, or a sentence alone", () => {
  const entries = entriesOf(DOCUMENT);
  expect(librariesOf(entries.get("python"))).toEqual({
    names: ["numpy", "sympy"],
    text: "A site built with Nix can add these. A program then installs one by importing it.",
    anchor: "python",
  });
  expect(librariesOf(entries.get("r"))).toMatchObject({
    names: ["dplyr", "MASS"],
    text: "A site built with Nix can add CRAN's packages, such as these, and your own.",
  });
  expect(librariesOf(entries.get("zig"))).toMatchObject({
    names: [],
    text: "A site built with Nix can add packages with a build.zig, and code of your own.",
  });
  expect(librariesOf(entries.get("jq"))).toBeUndefined();
});

test.each([
  ["errors, types on hover, completion and renaming.", "Errors, types, completion and renaming"],
  ["Errors as the reader types, hover and completion.", "Errors, help on hover and completion"],
  ["errors, completion; no hover.", "Errors and completion"],
  ["errors.", "Errors are marked"],
])("%s is %s", (line, words) => {
  expect(editorWords(line)).toBe(words);
});

test.each([
  [["python", "Python", "CPython 3.14 (Pyodide)", "3.14"], "CPython 3.14 (Pyodide)"],
  [["html", "HTML", "The browser", "current"], "The browser's own engine"],
  [
    ["glsl", "GLSL", "The browser's WebGL, checked by glslang", "ES 3.00, glslang 16.6.0"],
    "The browser's WebGL, checked by glslang",
  ],
  [["csharp", "C#", "Roslyn", "C# 15, .NET 11.0.1"], "C# 15, .NET 11.0.1"],
  [["idris2", "Idris 2", "Idris", "0.8.0"], "Idris 2, version 0.8.0"],
  [["lua", "Lua", "Lua", "5.5.1"], "Lua 5.5.1"],
] as const)("%s run on %s", ([id, name, engine, version], words) => {
  expect(engineWords(id, name, engine, version)).toBe(words);
});

test("the project that runs a language is a link in the words on its version", () => {
  const Pyodide = { text: "Pyodide", url: "https://pyodide.org/" };
  expect(engineLinks("python", "CPython 3.14 (Pyodide)")).toEqual(["CPython 3.14 (", Pyodide, ")"]);
  expect(engineLinks("rust", "Rust 1.101.0")).toEqual([
    "Rust 1.101.0",
    ", checked by ",
    { text: "rust-analyzer", url: "https://rust-analyzer.github.io/" },
  ]);
  expect(engineLinks("go", "Go 1.27.5")).toEqual(["Go 1.27.5"]);
  expect(() => engineLinks("python", "CPython 3.15")).toThrow("does not name Pyodide");
});
