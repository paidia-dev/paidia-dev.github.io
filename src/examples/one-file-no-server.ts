import type { ExampleContent } from "../lib/example";

const CODE = `# Distance to the horizon
heights = {  # in metres
    "Beach": 2,
    "Lighthouse": 30,
    "Eiffel Tower": 276,
    "Mont Blanc": 4806,
    "Airliner": 11_000,
}
for place, height in heights.items():
    km = 3.57 * height**0.5
    print(f"{place:<13}{km:4.0f} km")`;

export default {
  description:
    "A page with a playground in one HTML file. It opens with a double click and needs no server and no network.",
  play: { id: "horizon", language: "python", tabs: "run", code: CODE, precompute: true },
  tries: [
    ["file-code", "The file holds the page, Paidia and Python"],
    ["wifi-off", "Send it by mail or on a USB stick: it works offline"],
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
    <title>The horizon</title>
    <link rel="stylesheet" href="paidia/element/static.css">
    <script src="paidia/pack.js"></script>
    <script type="module">
      import "@paidia/core/element/define";
    </script>
  </head>
  <body>
    <paidia-playground language="python" tabs="run">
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
  note: "With Python the file has 22 MB. Languages that need a server or threads cannot be part of it.",
  docs: ["offline"],
} satisfies ExampleContent;
