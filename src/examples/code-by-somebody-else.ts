import type { ExampleContent } from "../lib/example";
import js from "./files/answer.js?raw";

/** What a model answered, as Markdown. */
export const ANSWER = `Yes. The area of a pizza grows with the square of its diameter:

\`\`\`python
from math import pi

def area(diameter):
    return pi * (diameter / 2) ** 2

print(f"1 × 45 cm: {area(45):,.0f} cm²")
print(f"2 × 30 cm: {2 * area(30):,.0f} cm²")
\`\`\`

The large pizza is 12.5 % larger than the two small ones together.`;

export default {
  description:
    "The answer of an AI, with its code as a playground. The page marks the code as foreign, so it runs only when the reader presses Run.",
  tries: [
    ["bot", "The page turns the code in an answer into a playground"],
    ["square-play", "Press Run to start the code"],
    ["ban", "Press the button below the answer: a script of the page cannot start the code"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<div id="answer">${ANSWER}</div>
<script type="module" src="/answer.js"></script>`,
    },
    { name: "answer.js", language: "js", code: js },
  ],
  docs: ["sandbox", "scripts"],
} satisfies ExampleContent;
