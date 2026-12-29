import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/versions.css?raw";

const program = (from: string) => `// Museum visitors per year, in thousands
const visitors = {
  2024: 970, 2025: 985, 2026: 1000,
};
${from}
for (const [year, n] of Object.entries(visitors)) {
  const share = (n - from) / (1000 - from);
  console.log(year, "█".repeat(24 * share), n);
}`;
const FULL = "const from = 0; // start of the axis";
const CUT = "const from = 960; // start of the axis";
/** The two versions, and the same change as a patch. The marks name lines, counted from 1. */
export const BEFORE = program(CUT);
export const AFTER = program(FULL);
export const PATCH = BEFORE.replace(/^/gm, " ").replace(` ${CUT}`, `-${CUT}\n+${FULL}`);

export default {
  description:
    "Two versions of a JavaScript program with the changed line marked, side by side or in one block. Both run: a bar chart with a cut axis, and the same chart with an axis from 0.",
  wide: true,
  tries: [
    ["git-compare", "Compare the two charts: the numbers are the same, only the axis differs"],
    ["play", "Both versions run: set from to 900 and press Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/versions.css">
<div class="versions">
  <paidia-playground language="javascript" title="Before" markers="del={5}" precompute>
    <pre><code>${escapeHtml(BEFORE)}</code></pre>
  </paidia-playground>
  <paidia-playground language="javascript" title="After" markers="ins={5}" precompute>
    <pre><code>${escapeHtml(AFTER)}</code></pre>
  </paidia-playground>
</div>

<!-- Or the change in one block: -->
<paidia-playground language="javascript" diff precompute>
  <pre><code>${escapeHtml(PATCH)}</code></pre>
</paidia-playground>`,
    },
    { name: "versions.css", language: "css", code: css },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`javascript playground diff precompute
${PATCH}
\`\`\``,
    },
  ],
  docs: ["outputs", "fences"],
} satisfies ExampleContent;
