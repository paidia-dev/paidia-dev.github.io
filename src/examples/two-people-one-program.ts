import type { ExampleContent } from "../lib/example";

/** The program that both people have before them. */
export const CODE = `// FizzBuzz
for (let n = 1; n <= 15; n++) {
  if (n % 15 === 0) console.log("FizzBuzz");
  else if (n % 3 === 0) console.log("Fizz");
  else if (n % 5 === 0) console.log("Buzz");
  else console.log(n);
}`;

export default {
  description:
    "Two editors share one program: what one person types appears in the other editor, and so does the result of each run.",
  wide: true,
  tries: [
    ["users", "Type in one editor: the text appears in the other"],
    ["play", "Press Run in one: both show the result"],
    ["shield-check", "Code from the other person runs only when you press Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="pair" language="javascript">
  <pre><code>${CODE}</code></pre>
</paidia-playground>
<script type="module" src="/pair.js"></script>`,
    },
    {
      name: "pair.js",
      language: "js",
      code: `// Built with your site's bundler: npm install @paidia/core yjs y-websocket
import "@paidia/core/element/define";
import { bindShared } from "@paidia/core/shared";
import { WebsocketProvider } from "y-websocket";
import * as Y from "yjs";

// Your server passes the changes on. \`pair-1\` names the document.
const doc = new Y.Doc();
const provider = new WebsocketProvider("wss://edit.example.org", "pair-1", doc);
const code = doc.getText("code");

const playground = await document.querySelector("#pair").ready;
if (!provider.synced) await new Promise((resolve) => provider.once("sync", resolve));
// A new document begins with the page's program.
if (code.length === 0) code.insert(0, playground.code);

bindShared(playground, { code, outputs: doc.getMap("outputs") });`,
    },
  ],
  note: 'This site has no server, so both editors are on one page and a script passes the changes between them. Between two computers you need <a href="https://docs.yjs.dev/">Yjs</a> and a server.',
  docs: ["shared-text"],
} satisfies ExampleContent;
