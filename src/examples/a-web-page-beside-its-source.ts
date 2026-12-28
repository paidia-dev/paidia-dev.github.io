import { escapeHtml } from "../lib/highlight";
import type { ExampleContent } from "../lib/example";

/** The reader's program: a small page with its style. */
export const CODE = `<article>
  <h2>Kiwi</h2>
  <p>It cannot fly, and it lays very large eggs.</p>
  <button>Read more</button>
</article>

<style>
  article {
    padding: 1.5rem;
    border-radius: 1rem;
    background: #c6f432;
    color: #0b1f4b;
    font: 1.125rem/1.5 system-ui;
  }
  button {
    padding: 0.75rem 1.5rem;
    border: 0;
    border-radius: 2rem;
    background: #0b1f4b;
    color: white;
    font: inherit;
  }
</style>`;

export default {
  description:
    "HTML and CSS on the left, the page that they make on the right. The page follows as the reader types.",
  wide: true,
  tries: [
    ["app-window", "Press Run once: from then on the page follows what you type"],
    ["palette", "Change a colour or a corner"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/beside.css">
<div class="beside">
  <paidia-playground id="card" language="html" tabs="none">
    <pre><code>${escapeHtml(CODE).replaceAll("&gt;", ">").replaceAll("&quot;", '"')}</code></pre>
  </paidia-playground>
  <paidia-output for="card" output="page"></paidia-output>
</div>`,
    },
    {
      name: "beside.css",
      language: "css",
      code: `/* Side by side where both have 22rem, else one below the other. */
.beside {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(22rem, 100%), 1fr));
  gap: 1rem;
}
.beside > * {
  margin: 0;
}`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundOutput } from "@paidia/react";
import card from "./card.html?raw"; // the file's text, with Vite
import "./beside.css";

export function Beside() {
  return (
    <div className="beside">
      <Playground id="card" language="html" tabs="none" defaultValue={card} />
      <PlaygroundOutput htmlFor="card" output="page" />
    </div>
  );
}`,
    },
  ],
  note: "The page is drawn without its scripts. JavaScript has a playground of its own, which shows the console.",
  docs: ["outputs"],
} satisfies ExampleContent;
