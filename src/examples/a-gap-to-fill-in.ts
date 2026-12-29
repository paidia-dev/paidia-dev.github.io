import type { ExampleContent } from "../lib/example";

const BEFORE = `# An 8 × 8 chessboard
for row in range(8):
    for column in range(8):`;
const GAP = "        dark = column % 2 == 1";
const AFTER = `        print("🟫" if dark else "⬜", end="")
    print()`;

export default {
  description:
    "A Python program with one line to edit, which turns stripes into a chessboard. The lines around it are fixed.",
  play: {
    id: "board",
    language: "python",
    tabs: "run",
    shown: ["prelude", "after"],
    prelude: BEFORE,
    code: GAP,
    afterCode: AFTER,
    precompute: true,
  },
  tries: [
    ["pencil-line", "Change the line so that the stripes become a chessboard"],
    ["lock", "The lines around it cannot be edited"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" tabs="run" shown="prelude after">
  <template data-prelude>
${BEFORE}
  </template>
  <pre><code>${GAP}</code></pre>
  <template data-after>${AFTER}</template>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python prelude shown
${BEFORE}
\`\`\`

\`\`\`python after shown
${AFTER}
\`\`\`

\`\`\`python playground tabs="run"
${GAP}
\`\`\``,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { after, before, gap } from "./board.ts";

export function Board() {
  return (
    <Playground
      language="python"
      tabs="run"
      shown="prelude after"
      prelude={before}
      defaultValue={gap}
      afterCode={after}
    />
  );
}`,
    },
  ],
  docs: ["notebooks", "exercises"],
} satisfies ExampleContent;
