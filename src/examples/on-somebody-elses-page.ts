import type { ExampleContent } from "../lib/example";

const PROGRAM = "print(6 * 7)";

export default {
  description:
    "A playground in a frame, for a wiki, a learning platform or a blog that takes a piece of HTML and no script.",
  // The bar that a framed playground has by default.
  play: { id: "framed", language: "python", code: PROGRAM, toolbar: "run stop" },
  tries: [
    ["frame", "A wiki or a course page needs to take one iframe and no script"],
    ["link", "The program stands in the frame's address, behind the #"],
    ["shield-check", "It runs only once the reader presses Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<iframe
  src="https://play.example.org/paidia/embed/#language=python&amp;code=${encodeURIComponent(PROGRAM)}"
  title="A Python playground"
  width="100%"
  height="400"
></iframe>`,
    },
    {
      name: "Your site",
      language: "sh",
      code: `# On play.example.org, a site of yours: --embed-page adds the page
# that the frame shows.
npm install @paidia/core @paidia/lang-python
npx paidia site public/paidia --base /paidia/ --embed-page \\
  node_modules/@paidia/lang-python`,
    },
    {
      name: "With a script",
      language: "js",
      code: `// Where the page may run a script: the frame is as high as what it
// shows, and the page can read the program and hear its edits.
import { embedFrame } from "@paidia/core/embed-frame";

const playground = embedFrame("#here", {
  page: "https://play.example.org/paidia/embed/",
  language: "python",
  code: "${PROGRAM}",
});
playground.addEventListener("input", (event) => {
  console.log(event.detail.value);
});`,
    },
  ],
  note: "The playground above is part of this page. In a frame it has Paidia's own look, light or dark as the reader's system is.",
  docs: ["framed-embed"],
} satisfies ExampleContent;
