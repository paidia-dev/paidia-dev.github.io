import type { ExampleContent } from "../lib/example";
import css from "./files/worksheet.css?raw";

export const TASK = "What does each program print? Write it down first, then run it.";
export const PROGRAMS = [
  "numbers = [3, 1, 2]\nprint(sorted(numbers), numbers)",
  "numbers = [3, 1, 2]\nprint(numbers.sort(), numbers)",
] as const;

export default {
  description:
    "Python exercises that run on the screen. On paper each has its code and lines to write on, with no buttons and no results.",
  tries: [
    ["file-text", "On paper there are lines to write on, and no buttons"],
    ["printer", "Print opens your browser's window for printing"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/worksheet.css">
<div class="worksheet">
  <h2>Lists</h2>
  <p>${TASK}</p>
  <ol>
${PROGRAMS.map(
  (code) => `    <li>
      <paidia-playground language="python" editor="none">
        <pre><code>${code}</code></pre>
      </paidia-playground>
      <div class="lines"></div>
    </li>`,
).join("\n")}
  </ol>
</div>`,
    },
    { name: "worksheet.css", language: "css", code: css },
  ],
  docs: ["styling"],
} satisfies ExampleContent;
