import type { ExampleContent } from "../lib/example";

export const CODE = `# Waiting times between eruptions
# of the Old Faithful geyser
hist(faithful$waiting, breaks = 20,
     col = "#ff7a45", border = "white",
     main = "Old Faithful",
     xlab = "Waiting time (minutes)")`;

export default {
  description:
    "An R program that draws a histogram of the waiting times between eruptions of a geyser. The chart is in the page from the start, and the reader can change it.",
  tries: [
    ["zap", "The chart was drawn when the site was built"],
    ["pencil-line", "Set breaks to 5 and press Run: the bars get wider"],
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
