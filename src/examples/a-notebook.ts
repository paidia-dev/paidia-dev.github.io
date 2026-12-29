import type { ExampleContent } from "../lib/example";

/** Each cell with the text above it. A cell needs the one before it. */
export const CELLS = [
  {
    id: "angle",
    text: `Around 240 BC, Eratosthenes measured the size of the Earth.
At noon on the summer solstice, a 100 cm stick in Alexandria
casts a shadow of 12.6 cm. The angle of the sunlight, in degrees:`,
    code: `from math import atan, degrees

stick, shadow = 100, 12.6
angle = degrees(atan(shadow / stick))
round(angle, 1)`,
  },
  {
    id: "earth",
    needs: "angle",
    text: `At the same time, about 800 km to the south, the sun is
directly overhead. The circumference of the Earth, in km:`,
    code: "circumference = 800 * 360 / angle\nround(circumference)",
  },
  {
    id: "off",
    needs: "earth",
    text: `The modern value is 40,008 km. The error of the measurement:`,
    code: 'error = circumference / 40_008 - 1\nf"{error:.1%}"',
  },
] as const;

export default {
  description:
    "Three Python cells between paragraphs of text calculate the circumference of the Earth. Each cell uses the variables of the ones before it, as in Jupyter.",
  tries: [
    ["play", "Run the last cell: the cells before it run first"],
    ["pencil-line", "Change the shadow to 15: the results below are marked as out of date"],
    ["layers", "A cell shows the value of its last line"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: CELLS.map(
        (cell) => `<p>${cell.text}</p>
<paidia-playground id="${cell.id}" language="python" tabs="run"
  session="earth"${"needs" in cell ? ` depends-on="${cell.needs}"` : ""} precompute>
  <pre><code>${cell.code}</code></pre>
</paidia-playground>`,
      ).join("\n\n"),
    },
    {
      name: "Markdown",
      language: "md",
      code: CELLS.map(
        (cell) => `${cell.text}

\`\`\`python playground tabs="run" id="${cell.id}" session="earth"${"needs" in cell ? ` depends-on="${cell.needs}"` : ""} precompute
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
