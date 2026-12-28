import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";

export const CODE = `<div class="planet"></div>
<style>
  .planet {
    width: 2rem;
    height: 2rem;
    margin: 5rem auto;
    border-radius: 50%;
    background: orangered;
    animation: orbit 3s linear infinite;
  }
  @keyframes orbit {
    from { transform: rotate(0deg) translateX(4rem); }
    to { transform: rotate(360deg) translateX(4rem); }
  }
  @media (prefers-reduced-motion: reduce) {
    .planet { animation: none; }
  }
</style>`;

export default {
  description:
    "HTML and CSS that move a planet around. The picture changes while the reader types.",
  tries: [
    ["gauge", "Change 3s to 1s, and the planet hurries"],
    ["pause", "Pause stops everything that moves"],
    ["circle-person-arms-spread", "It stands still for readers who asked for less motion"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="html" tabs="page" autorun>
  <pre><code>${escapeHtml(CODE)}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`html playground tabs="page" autorun
${CODE}
\`\`\``,
    },
  ],
  note: "Scripts in the drawn page do not run, so what moves is CSS or SVG. With <code>autorun</code> the picture is drawn once the reader scrolls to it. Without it, it waits for Run.",
  docs: ["outputs"],
} satisfies ExampleContent;
