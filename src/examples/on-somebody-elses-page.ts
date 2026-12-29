import type { ExampleContent } from "../lib/example";

const PROGRAM = `// The wheat and chessboard problem: one grain on
// the first square, twice as many on each next one
let grains = 0n;
for (let square = 0n; square < 64n; square++) {
  grains += 2n ** square;
}
console.log(grains.toLocaleString("en"), "grains");`;

export default {
  description:
    "A playground in an iframe, for a wiki, a learning platform or a blog that accepts HTML but no scripts.",
  // The bar that a framed playground has by default.
  play: { id: "framed", language: "javascript", code: PROGRAM, toolbar: "run stop" },
  tries: [
    ["frame", "The wiki or course page only has to accept an iframe, not a script"],
    ["link", "The program is part of the frame's address, after the #"],
    ["shield-check", "The program runs only when the reader presses Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<iframe
  src="https://play.example.org/paidia/embed/#language=javascript&amp;code=${encodeURIComponent(PROGRAM)}"
  title="The wheat and chessboard problem"
  width="100%"
  height="400"
></iframe>`,
    },
    {
      name: "Your site",
      language: "sh",
      code: `# On play.example.org, a site of yours: --embed-page adds the page
# that the frame shows.
npm install @paidia/core @paidia/lang-javascript
npx paidia site public/paidia --base /paidia/ --embed-page \\
  node_modules/@paidia/lang-javascript`,
    },
    {
      name: "With a script",
      language: "js",
      code: `// Where the page may run a script: the frame is as high as what it
// shows, and the page can read the program and hear its edits.
import { embedFrame } from "@paidia/core/embed-frame";

const playground = embedFrame("#here", {
  page: "https://play.example.org/paidia/embed/",
  language: "javascript",
  code: \`${PROGRAM}\`,
});
playground.addEventListener("input", (event) => {
  console.log(event.detail.value);
});`,
    },
  ],
  note: "The playground above is part of this page. In a frame it has Paidia's own look, light or dark like the reader's system.",
  docs: ["framed-embed"],
} satisfies ExampleContent;
