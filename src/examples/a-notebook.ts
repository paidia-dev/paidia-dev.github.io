import type { ExampleContent } from "../lib/example";

/** Each cell with the text above it. A cell needs the one before it. */
export const CELLS = [
  {
    id: "week",
    text: "The temperatures of three days, in degrees Celsius:",
    code: 'days = {"Mon": 18, "Tue": 21, "Wed": 24}\nmax(days.values())',
  },
  {
    id: "mean",
    needs: "week",
    text: "How warm was it on average?",
    code: "mean = sum(days.values()) / len(days)\nmean",
  },
  {
    id: "warm",
    needs: "mean",
    text: "Which days were warmer than that?",
    code: "[day for day in days if days[day] > mean]",
  },
] as const;

export default {
  description:
    "Three Python cells between lines of text. Each cell uses what the ones before it made, as in Jupyter.",
  tries: [
    ["play", "Run the last cell: the ones that it needs run first"],
    ["pencil-line", "Change a temperature: the results below it are marked as old"],
    ["layers", "A cell shows the value of its last line"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: CELLS.map(
        (cell) => `<p>${cell.text}</p>
<paidia-playground id="${cell.id}" language="python"
  session="weather"${"needs" in cell ? ` depends-on="${cell.needs}"` : ""} precompute>
  <pre><code>${cell.code}</code></pre>
</paidia-playground>`,
      ).join("\n\n"),
    },
    {
      name: "Markdown",
      language: "md",
      code: CELLS.map(
        (cell) => `${cell.text}

\`\`\`python playground id="${cell.id}" session="weather"${"needs" in cell ? ` depends-on="${cell.needs}"` : ""} precompute
${cell.code}
\`\`\``,
      ).join("\n\n"),
    },
    {
      name: "Astro",
      language: "js",
      code: `// astro.config.mjs
import paidia from "@paidia/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [
    paidia({
      dir: "playgrounds",
      base: "/paidia/",
      // Lets a fence in Markdown say \`session\`.
      allow: ["session"],
    }),
  ],
});`,
    },
  ],
  docs: ["notebooks", "results-before-run"],
} satisfies ExampleContent;
