import type { ExampleContent } from "../lib/example";

/** The program that both people have before them. */
export const CODE = `const friends = ["Ada", "Alan"];

for (const name of friends) {
  console.log(\`Hello \${name}\`);
}`;

export default {
  description:
    "Two editors share one program: what one person types appears for the other, and so does the result of each run.",
  wide: true,
  tries: [
    ["users", "Type in one editor and watch the other"],
    ["play", "Run in one: both show the result"],
    ["shield-check", "What the other person typed runs only once you press Run"],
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
  note: 'This site has no server, so both editors are on one page and a small stand-in passes the changes on. Between two computers, <a href="https://docs.yjs.dev/">Yjs</a> and a server of yours do it.',
  docs: ["shared-text"],
} satisfies ExampleContent;
