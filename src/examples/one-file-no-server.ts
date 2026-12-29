import type { ExampleContent } from "../lib/example";

const CODE = `squares = [n * n for n in range(6)]
print(squares)`;

export default {
  description:
    "A page with a playground in one HTML file, which opens with a double click and needs neither a server nor a network.",
  play: { id: "squares", language: "python", code: CODE, precompute: true },
  tries: [
    ["file-code", "The file holds the page, Paidia and Python"],
    ["wifi-off", "Hand it out by mail or on a disk: it needs no network"],
  ],
  sources: [
    {
      name: "lesson.html",
      language: "html",
      code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Squares</title>
    <link rel="stylesheet" href="paidia/element/static.css">
    <script src="paidia/pack.js"></script>
    <script type="module">
      import "@paidia/core/element/define";
    </script>
  </head>
  <body>
    <paidia-playground language="python">
      <pre><code>${CODE}</code></pre>
    </paidia-playground>
  </body>
</html>`,
    },
    {
      name: "Terminal",
      language: "sh",
      code: `npm install @paidia/core @paidia/lang-python
npx paidia pack --page lesson.html to-take-home.html node_modules/@paidia/lang-python`,
    },
  ],
  note: "With Python the file has 22 MB. Languages that need a server or threads do not go into it.",
  docs: ["offline"],
} satisfies ExampleContent;
