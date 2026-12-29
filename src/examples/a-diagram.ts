import type { ExampleContent } from "../lib/example";

const CODE = `// Troubleshooting a lamp
digraph {
  node [shape=box, style="rounded,filled",
        fontcolor=black, fillcolor="#ffd479"]
  plug [label="Is the lamp plugged in?"]
  bulb [label="Does a new bulb work?"]

  node [fillcolor="#9be7a5"]
  put  [label="Plug it in"]
  keep [label="Keep the new bulb"]
  fix  [label="Repair the lamp"]

  plug -> put  [label=" no"]
  plug -> bulb [label=" yes"]
  bulb -> keep [label=" yes"]
  bulb -> fix  [label=" no"]
}`;

export default {
  description:
    "A flowchart written as text in the language of Graphviz. The drawing follows as the reader types, and each part of it leads to its lines.",
  play: { id: "lamp", language: "dot", code: CODE, precompute: true },
  tries: [
    ["mouse-pointer-click", "Press a box: its lines in the code are marked"],
    ["pencil-line", "Add rankdir=LR below digraph {: the chart runs from left to right"],
  ],
  sources: [
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`dot playground precompute
${CODE}
\`\`\``,
    },
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="dot" precompute>
  <pre><code>${CODE.replaceAll(">", "&gt;")}</code></pre>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import lamp from "./lamp.gv?raw"; // the file's text, with Vite

export function Lamp() {
  return <Playground language="dot" defaultValue={lamp} />;
}`,
    },
  ],
  note: `To show the drawing alone, write <code>editor="none"</code>. <a href="/languages/d2/">D2</a> draws larger diagrams, and <a href="/languages/dbml/">DBML</a> the tables of a database.`,
  docs: ["results-before-run", "editor"],
} satisfies ExampleContent;
