import type { ExampleContent } from "../lib/example";
import { escapeHtml } from "../lib/escape";
import css from "./files/words.css?raw";

export const CODE = `def gcd(a, b):
    while b != 0:
        a, b = b, a % b
    return a

print(gcd(252, 105))`;

/** The text: each button is a phrase, and `markers` the place in the code that it is about. */
export const TEXT = `<p>
  Euclid's algorithm finds the greatest common divisor of two numbers.
  <paidia-control for="gcd" name="mark" markers="{2}">
    <button type="button">Until b is 0</button></paidia-control>,
  it replaces a with b, and b with
  <paidia-control for="gcd" name="mark" markers='"a % b"'>
    <button type="button">the remainder</button></paidia-control>
  of a divided by b. Then
  <paidia-control for="gcd" name="mark" markers="{4}">
    <button type="button">a is the result</button></paidia-control>.
</p>`;

export default {
  description:
    "An explanation of Euclid's algorithm whose phrases are linked to the code: while the reader points at one, its place in the program is marked.",
  tries: [
    ["mouse-pointer-click", "Point at an underlined phrase: its place in the code is marked"],
    ["pencil-line", "Add a line above the loop: the phrases still mark the right places"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/words.css">
${TEXT}
<paidia-playground id="gcd" language="python" tabs="run" precompute>
  <pre><code>${escapeHtml(CODE)}</code></pre>
</paidia-playground>`,
    },
    { name: "words.css", language: "css", code: css.trimEnd() },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundControl } from "@paidia/react";
import type { ReactNode } from "react";
import gcd from "./gcd.py?raw"; // the file's text, with Vite
import "./words.css";

const Mark = ({ at, children }: { at: string; children: ReactNode }) => (
  <PlaygroundControl htmlFor="gcd" name="mark" markers={at}>
    <button type="button">{children}</button>
  </PlaygroundControl>
);

export function Gcd() {
  return (
    <>
      <p>
        Euclid's algorithm finds the greatest common divisor of two
        numbers. <Mark at="{2}">Until b is 0</Mark>, it replaces a with b,
        and b with <Mark at='"a % b"'>the remainder</Mark> of a divided by b.
        Then <Mark at="{4}">a is the result</Mark>.
      </p>
      <Playground id="gcd" language="python" tabs="run" defaultValue={gcd} />
    </>
  );
}`,
    },
  ],
  docs: ["outputs"],
} satisfies ExampleContent;
