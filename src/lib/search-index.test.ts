// What people type, and what must come first: names with a slip, other names of
// a thing, and questions.
import { expect, test } from "vitest";
import { pieces, score } from "./fuzzy.ts";
import { searchIndex } from "./search-index.ts";

const { entries, often } = searchIndex();
const find = (query: string) =>
  entries
    .map((entry) => ({ entry, fits: score(query, entry.title, entry.words, entry.weight) }))
    .filter(({ fits }) => fits > 0)
    .sort((a, b) => b.fits - a.fits)
    .map(({ entry }) => entry.title);

test.each([
  ["pyhton", "Python"],
  ["hskl", "Haskell"],
  ["csharp", "C#"],
  ["golang", "Go"],
  ["coq", "Rocq"],
  ["bash", "Shell"],
  ["latex", "LaTeX formulas"],
  ["mermaid", "A diagram"],
  ["quantum", "OpenQASM"],
  ["react", "Add it to React"],
  ["docusarus", "Add it to Docusaurus"],
  ["how do i install", "Add it to an HTML page"],
  ["quiz", "An exercise that checks itself"],
  ["excercise", "An exercise that checks itself"],
  ["jupyter", "A notebook"],
  ["iframe", "On somebody else's page"],
  ["github pages", "On GitHub Pages"],
  ["matplotlib", "A chart"],
  ["slider", "A result with a slider"],
  ["own language", "Your own language"],
  ["research", "A demo for a paper"],
  ["type system", "A demo for a paper"],
  ["dark mode", "Look and themes"],
  ["csp", "Headers for your host"],
  ["security", "The sandbox"],
  ["broken", "When it does not work"],
  ["mobile", "Browsers and phones"],
])("%s finds %s first", (query, title) => {
  expect(find(query)[0]).toBe(title);
});

test("an attribute's name finds the attribute, then the example that shows it", () => {
  expect(find("precompute").slice(0, 2)).toEqual(["precompute", "Results before Run"]);
});

test("what fits nothing finds nothing", () => {
  expect(find("kotlin")).toEqual([]);
});

test("every page often looked for is in the index", () => {
  expect(often).not.toContain(-1);
});

test("the letters that were typed are marked", () => {
  const marked = pieces("Haskell", "hskl").map(({ text, found }) => (found ? `[${text}]` : text));
  expect(marked.join("")).toBe("[H]a[s][k]e[l]l");
});
