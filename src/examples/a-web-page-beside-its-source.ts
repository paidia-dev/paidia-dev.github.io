import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/beside.css?raw";

/** The reader's page, and its style sheet in a playground of its own. */
export const PAGE = `<link rel="stylesheet" href="card.css">
<article>
  <h2>Kiwi</h2>
  <p>It cannot fly, and it lays very large eggs.</p>
  <button>Read more</button>
</article>`;
export const STYLE = `article {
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
}`;

export default {
  description:
    "HTML in one editor, its style sheet in another, and the page that they make beside them. The page follows as the reader types in either.",
  wide: true,
  tries: [
    ["app-window", "Press Run once: from then on the page follows what you type"],
    ["palette", "Change a colour or a corner in the style sheet"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/beside.css">
<div class="beside">
  <paidia-playground id="card" language="html" tabs="none" notes>
    <pre><code>${escapeHtml(PAGE)}</code></pre>
    <template data-file="card.css" data-from="style"></template>
  </paidia-playground>
  <paidia-playground id="style" language="css" tabs="none" toolbar="reset">
    <pre><code>${STYLE}</code></pre>
  </paidia-playground>
  <paidia-output for="card" output="page"></paidia-output>
</div>`,
    },
    { name: "beside.css", language: "css", code: css.trimEnd() },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundOutput } from "@paidia/react";
import page from "./card.html?raw"; // the file's text, with Vite
import style from "./card.css?raw";
import "./beside.css";

const files = [{ name: "card.css", text: style, from: "style" }];

export function Beside() {
  return (
    <div className="beside">
      <Playground id="card" language="html" tabs="none" files={files} defaultValue={page} />
      <Playground id="style" language="css" tabs="none" toolbar={["reset"]} defaultValue={style} />
      <PlaygroundOutput htmlFor="card" output="page" />
    </div>
  );
}`,
    },
  ],
  note: "The page is drawn without its scripts. JavaScript has a playground of its own, which shows the console.",
  docs: ["input-and-files", "outputs"],
} satisfies ExampleContent;
