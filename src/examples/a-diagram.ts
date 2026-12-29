import type { ExampleContent } from "../lib/example";

const CODE = `digraph {
  rankdir=LR
  node [shape=box, style=rounded]

  code   [label="Code"]
  tests  [label="Tests"]
  review [label="Review"]
  main   [label="Release"]

  code -> tests -> review -> main
  tests -> code  [label="red", style=dashed]
}`;

export default {
  description:
    "A diagram that is written as text, in the language of Graphviz. The drawing follows as the reader types, and each part of it leads to its lines.",
  play: { id: "release", language: "dot", code: CODE, precompute: true },
  tries: [
    ["mouse-pointer-click", "Press a box: its places in the text are marked"],
    ["pencil-line", "Add a line such as review -> code"],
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
import release from "./release.gv?raw"; // the file's text, with Vite

export function Release() {
  return <Playground language="dot" defaultValue={release} />;
}`,
    },
  ],
  note: `To show the drawing alone, write <code>editor="none"</code>. <a href="/languages/d2/">D2</a> draws larger diagrams, and <a href="/languages/dbml/">DBML</a> the tables of a database.`,
  docs: ["results-before-run", "editor"],
} satisfies ExampleContent;
