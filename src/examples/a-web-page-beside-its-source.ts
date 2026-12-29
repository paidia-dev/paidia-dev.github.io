import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/beside.css?raw";

/** The reader's page, and its style sheet in a playground of its own. */
export const PAGE = `<link rel="stylesheet" href="ticket.css">
<article>
  <p>Friday 14 May, 20:00</p>
  <h2>The Night Owls</h2>
  <p>Row 7, seat 12</p>
</article>`;
export const STYLE = `article {
  width: 14rem;
  margin: 2rem auto;
  padding: 1.5rem 2rem;
  border-radius: 1rem;
  background: linear-gradient(
    135deg, #4c1d95, #be185d, #c2410c);
  /* Round notches at both sides */
  mask: radial-gradient(
    1rem, #0000 97%, #000) 9rem;
  color: white;
  font: 1.125rem / 1.2 system-ui;
}
h2 {
  margin: 1rem 0;
  font-size: 2.25rem;
}`;

export default {
  description:
    "HTML in one editor, its style sheet in another, and the page beside them. The page follows as the reader types in either.",
  wide: true,
  tries: [
    ["app-window", "Press Run once: from then on the page follows as you type"],
    ["palette", "Change 135deg to 45deg: the gradient runs in another direction"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/beside.css">
<div class="beside">
  <paidia-playground id="ticket" language="html" tabs="none" notes>
    <pre><code>${escapeHtml(PAGE)}</code></pre>
    <template data-file="ticket.css" data-from="style"></template>
  </paidia-playground>
  <paidia-playground id="style" language="css" tabs="none" toolbar="reset">
    <pre><code>${STYLE}</code></pre>
  </paidia-playground>
  <paidia-output for="ticket" output="page"></paidia-output>
</div>`,
    },
    { name: "beside.css", language: "css", code: css.trimEnd() },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundOutput } from "@paidia/react";
import page from "./ticket.html?raw"; // the file's text, with Vite
import style from "./ticket.css?raw";
import "./beside.css";

const files = [{ name: "ticket.css", text: style, from: "style" }];

export function Beside() {
  return (
    <div className="beside">
      <Playground id="ticket" language="html" tabs="none" files={files} defaultValue={page} />
      <Playground id="style" language="css" tabs="none" toolbar={["reset"]} defaultValue={style} />
      <PlaygroundOutput htmlFor="ticket" output="page" />
    </div>
  );
}`,
    },
  ],
  note: "Scripts in the page do not run. For JavaScript there is a playground of its own, which shows the console.",
  docs: ["input-and-files", "outputs"],
} satisfies ExampleContent;
