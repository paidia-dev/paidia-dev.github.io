import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/versions.css?raw";

/** The two versions, and the same change as a patch. The marks name lines, counted from 1. */
export const BEFORE = `const words = ["pear", "fig", "apple"];
for (let i = 0; i < words.length; i++) {
  console.log(i + 1, words[i]);
}`;
export const AFTER = `const words = ["pear", "fig", "apple"];
for (const [i, word] of words.entries()) {
  console.log(i + 1, word);
}`;
export const PATCH = ` const words = ["pear", "fig", "apple"];
-for (let i = 0; i < words.length; i++) {
-  console.log(i + 1, words[i]);
+for (const [i, word] of words.entries()) {
+  console.log(i + 1, word);
 }`;

export default {
  description:
    "Two versions of a JavaScript program with the changed lines marked, side by side or in one block. Both run.",
  wide: true,
  tries: [
    ["git-compare", "Lines that went are red, new ones are green"],
    ["play", "Both versions run, so the reader sees that they do the same"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/versions.css">
<div class="versions">
  <paidia-playground language="javascript" title="Before" markers="del={2-3}" precompute>
    <pre><code>${escapeHtml(BEFORE)}</code></pre>
  </paidia-playground>
  <paidia-playground language="javascript" title="After" markers="ins={2-3}" precompute>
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
