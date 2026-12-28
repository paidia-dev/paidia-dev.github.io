import type { ExampleContent } from "../lib/example";

const CODE = `row = [1]
for line in range(9):
    print(" ".join(map(str, row)).center(27))
    row = [a + b for a, b in zip([0] + row, row + [0])]`;

export default {
  description:
    "The build of the site runs the program and writes what it printed into the page, so the result is there before anybody presses Run.",
  play: { id: "triangle", language: "python", code: CODE, precompute: true },
  tries: [
    ["zap", "The result is part of the page, and nothing has run yet"],
    ["search", "Search engines and readers without scripts have it too"],
    ["play", "Change 9 to 5 and press Run"],
  ],
  sources: [
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python playground precompute
${CODE}
\`\`\``,
    },
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" precompute>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "The build",
      language: "sh",
      code: `# Astro computes the results by itself.
# With other tools, run this each time after your site is built.
# \`public\` holds your pages, \`public/paidia\` the playgrounds.
npx paidia pages public public/paidia`,
    },
  ],
  note: "The build runs the programs on your machine, without the sandbox. Build only pages whose authors you trust.",
  docs: ["results-before-run", "building"],
} satisfies ExampleContent;
