import type { ExampleContent } from "../lib/example";

export const CODE = `# 272 eruptions of a geyser. The data comes with R.
hist(faithful$waiting,
     breaks = 20, col = "steelblue", border = "white",
     main = "Waiting for Old Faithful",
     xlab = "Minutes between two eruptions")`;

export default {
  description:
    "An R program that draws a histogram. The chart is in the page from the start, and the reader can change it.",
  tries: [
    ["zap", "The chart was drawn when this site was built"],
    ["sliders-horizontal", "Change the 20 to 40 or the colour, and press Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="r" tabs="run" precompute>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`r playground tabs="run" precompute
${CODE}
\`\`\``,
    },
  ],
  note: `Python draws with matplotlib, which its npm package does not have. A site that is built with Nix <a href="https://github.com/paidia-dev/languages/blob/main/docs/nix.md#python">can add it</a>.`,
  docs: ["outputs", "results-before-run"],
} satisfies ExampleContent;
