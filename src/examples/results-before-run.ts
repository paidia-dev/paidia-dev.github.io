import type { ExampleContent } from "../lib/example";

const CODE = `# The odd numbers in Pascal's triangle
row = [1]
for line in range(16):
    odd = ["▲" if n % 2 else " " for n in row]
    print(" ".join(odd).center(31))
    row = [a + b for a, b in zip([0] + row, row + [0])]`;

export default {
  description:
    "The build of the site runs the program and writes its output into the page, so the result shows before the reader presses Run.",
  play: { id: "triangle", language: "python", tabs: "run", code: CODE, precompute: true },
  tries: [
    ["zap", "The result is part of the page: nothing has run yet"],
    ["search", "Search engines and readers without JavaScript see it too"],
    ["play", "Change % 2 to % 3 and press Run for another pattern"],
  ],
  sources: [
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python playground tabs="run" precompute
${CODE}
\`\`\``,
    },
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" tabs="run" precompute>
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
  note: "The build runs the programs on your machine without the sandbox. Build only pages from authors you trust.",
  docs: ["results-before-run", "building"],
} satisfies ExampleContent;
