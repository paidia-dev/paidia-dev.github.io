import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/moving.css?raw";

export const CODE = `<!-- Pendulum wave -->
<div>
  <i></i><i></i><i></i><i></i><i></i>
  <i></i><i></i><i></i><i></i><i></i>
  <i></i><i></i><i></i><i></i><i></i>
</div>
<style>
  div { height: 16rem }
  i {
    /* Swings per minute: 20, 21, 22 … */
    --swings: calc(19 + sibling-index());
    animation: swing calc(30s / var(--swings))
      ease-in-out infinite alternate;
    /* Length for this frequency */
    height: calc(15rem * pow(20 / var(--swings), 2));
    width: 1.25rem;
    position: absolute;
    left: calc(50% - 0.625rem);
    transform-origin: top;
    color: oklch(0.7 0.19 calc(var(--swings) * 24deg));
    background:
      radial-gradient(circle at 50% calc(100% - 0.625rem),
        currentcolor 0.55rem, #0000 0.625rem),
      linear-gradient(#8886 0 0) center / 1px no-repeat;
  }
  @keyframes swing {
    from { rotate: 40deg }
    to { rotate: -40deg }
  }
  @media (prefers-reduced-motion: reduce) {
    i { animation-play-state: paused; animation-delay: -5s }
  }
</style>`;

export default {
  description:
    "A pendulum wave of fifteen pendulums in HTML and CSS, without a script. The picture changes while the reader types.",
  wide: true,
  tries: [
    ["timer", "After one minute all the pendulums swing together again"],
    ["gauge", "Change 30s to 60s: each pendulum swings half as fast"],
    [
      "pause",
      "Press Pause motion to stop it. With reduced motion set in the system, it stands still",
    ],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/moving.css">
<div class="moving">
  <paidia-output for="pendulums" output="page"></paidia-output>
  <paidia-playground id="pendulums" language="html" tabs="none" autorun>
    <pre><code>${escapeHtml(CODE)}</code></pre>
  </paidia-playground>
</div>`,
    },
    { name: "moving.css", language: "css", code: css },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`html playground tabs="page" autorun
${CODE}
\`\`\``,
    },
  ],
  note: "Scripts in the page do not run, so animations are made with CSS or SVG. With <code>autorun</code> the picture is drawn when the reader scrolls to it, without it after Run.",
  docs: ["outputs"],
} satisfies ExampleContent;
