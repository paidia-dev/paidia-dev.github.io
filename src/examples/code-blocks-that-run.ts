import type { ExampleContent } from "../lib/example";

/** The page's two blocks of code, in reading order (code-blocks-that-run.astro draws them). */
export const BLOCKS = [
  `const prices = [40, 5, 12];
console.log(prices.toSorted((a, b) => a - b));
console.log(prices);`,
  `console.log([40, 5, 12].toSorted());`,
] as const;

export default {
  description:
    "A page of documentation in Markdown. The reader can change and run each code block, and each shows its result from the start.",
  tries: [
    ["play", "Every code block has a Run button"],
    ["pencil", "Change a price and press Run"],
  ],
  sources: [
    {
      name: "Markdown",
      language: "md",
      code: `## toSorted()

\`toSorted()\` returns a sorted copy. The array itself does not change.

\`\`\`js playground precompute
${BLOCKS[0]}
\`\`\`

Without a function, the values are compared as strings:

\`\`\`js playground precompute
${BLOCKS[1]}
\`\`\``,
    },
    {
      name: "Astro",
      language: "js",
      code: `// astro.config.mjs
import paidia from "@paidia/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [paidia({ dir: "playgrounds", base: "/paidia/" })],
});`,
    },
    {
      name: "Other site builders",
      language: "html",
      code: `<!-- In the <head> of your theme. Each plain code block in a language
     that your site has becomes a playground. -->
<link rel="stylesheet" href="/paidia/element/static.css">
<script type="module" src="/paidia/element/define.js"
  data-upgrade="pre > code[class*='language-']"></script>`,
    },
  ],
  note: "With the script tag alone, a result shows after Run. Results from the start need the plugin or a step after the build.",
  docs: ["fences", "generators"],
} satisfies ExampleContent;
