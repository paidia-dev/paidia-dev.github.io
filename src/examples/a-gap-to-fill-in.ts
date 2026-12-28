import type { ExampleContent } from "../lib/example";

const BEFORE = `def largest(numbers):
    result = numbers[0]`;
const GAP = "    # Look at each number here.";
const AFTER = `    return result

print(largest([3, 41, 12, 9]))`;

export default {
  description:
    "A Python program with a gap. The lines around it are fixed, and the reader writes the ones that are missing.",
  play: {
    id: "largest",
    language: "python",
    shown: ["prelude", "after"],
    prelude: BEFORE,
    code: GAP,
    afterCode: AFTER,
    precompute: true,
  },
  tries: [
    ["lock", "The lines around the gap cannot be changed"],
    ["pencil-line", "Write the loop that finds the largest number"],
    ["target", "It is right when the program prints 41"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" shown="prelude after">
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

\`\`\`python playground
${GAP}
\`\`\``,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { after, before, gap } from "./largest.ts";

export function Largest() {
  return (
    <Playground
      language="python"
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
