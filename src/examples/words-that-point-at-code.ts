import type { ExampleContent } from "../lib/example";
import { escapeHtml } from "../lib/escape";
import css from "./files/words.css?raw";

export const CODE = `def gcd(a, b):
    while b > 0:
        a, b = b, a % b
    return a

print(gcd(252, 105))`;

/** The text: each button is a phrase, and `markers` the place in the code that it is about. */
export const TEXT = `<p>
  Euclid's way to the greatest common divisor: as long as
  <paidia-control for="gcd" name="mark" markers="{2}">
    <button type="button">something is left</button></paidia-control>,
  the smaller number takes the place of the larger one, and
  <paidia-control for="gcd" name="mark" markers='"a % b"'>
    <button type="button">the remainder</button></paidia-control>
  that of the smaller.
  <paidia-control for="gcd" name="mark" markers="{4}">
    <button type="button">The last number</button></paidia-control>
  is the answer.
</p>`;

export default {
  description:
    "A text whose phrases show the place in the code that they are about: it is marked while the reader points at the words.",
  tries: [
    ["mouse-pointer-click", "Point at an underlined phrase, or press it"],
    ["pencil-line", "Write a comment above the loop: the phrases still find their lines"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/words.css">
${TEXT}
<paidia-playground id="gcd" language="python" precompute>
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

export function Euclid() {
  return (
    <>
      <p>
        Euclid's way to the greatest common divisor: as long
        as <Mark at="{2}">something is left</Mark>, the smaller number
        takes the place of the larger one,
        and <Mark at='"a % b"'>the remainder</Mark> that of the
        smaller. <Mark at="{4}">The last number</Mark> is the answer.
      </p>
      <Playground id="gcd" language="python" defaultValue={gcd} />
    </>
  );
}`,
    },
  ],
  docs: ["outputs"],
} satisfies ExampleContent;
