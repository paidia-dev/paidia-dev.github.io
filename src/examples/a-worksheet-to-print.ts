import type { ExampleContent } from "../lib/example";
import css from "./files/worksheet.css?raw";

export const TASK = "Write down the output, then run the program to check it.";
export const PROGRAMS = [
  'print(3 * 7, "3" * 7)',
  "a = [1, 2]\nb = a\nb.append(3)\nprint(a)",
  "print(round(1.5), round(2.5))",
] as const;

export default {
  description:
    "A worksheet of three short Python programs that run on the screen. On paper each has its code and lines to write on, with no buttons and no results.",
  tries: [
    ["file-text", "Choose On paper: lines to write on take the place of the buttons"],
    ["printer", "Press Print to open the browser's print dialog"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/worksheet.css">
<div class="worksheet">
  <h2>What does it print?</h2>
  <p>${TASK}</p>
  <ol>
${PROGRAMS.map(
  (code) => `    <li>
      <paidia-playground language="python" editor="none" tabs="run">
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
