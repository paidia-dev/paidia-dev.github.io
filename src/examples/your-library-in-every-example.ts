import type { ExampleContent } from "../lib/example";

const LIBRARY = `def area(width, height):
    return width * height


def draw(width, height):
    return "\\n".join(["▒▒" * width] * height)`;

/** The examples of the page, in reading order (your-library-in-every-example.astro draws them). */
export const EXAMPLES = [
  { id: "area", code: "from shapes import area\n\nprint(area(6, 3))" },
  { id: "draw", code: "from shapes import draw\n\nprint(draw(6, 3))" },
] as const;

/** An example with the library as a file beside it, in the notation of the notes. */
export const withLibrary = (code: string) =>
  `# @filename: shapes.py\n${LIBRARY}\n# @filename: main.py\n${code}`;

export default {
  description:
    "Every example of a library's documentation can import the library, and its source is there to open and read.",
  tries: [
    ["file-code", "Open shapes.py above the code to read the library"],
    ["pencil", "Write another call: the editor knows area and draw"],
  ],
  sources: [
    {
      name: "index.html",
      language: "html",
      code: `${EXAMPLES.map(
        ({ code }) => `<paidia-playground class="shapes" language="python">
  <pre><code>${code}</code></pre>
</paidia-playground>`,
      ).join("\n")}
<script type="module" src="/library.js"></script>`,
    },
    {
      name: "library.js",
      language: "js",
      code: `const answer = await fetch("/shapes.py");
const files = [{ name: "shapes.py", text: await answer.text() }];

for (const playground of document.querySelectorAll(".shapes")) {
  playground.files = files;
}`,
    },
    { name: "shapes.py", language: "python", code: LIBRARY },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import shapes from "./shapes.py?raw"; // the file's text, with Vite

const files = [{ name: "shapes.py", text: shapes }];

export function Example({ code }: { code: string }) {
  return <Playground language="python" defaultValue={code} files={files} />;
}`,
    },
  ],
  note: 'Published packages such as NumPy are not files beside the code: a site that is built with Nix <a href="https://github.com/paidia-dev/languages/blob/main/docs/nix.md#add-libraries">adds them to the language</a>.',
  docs: ["input-and-files"],
} satisfies ExampleContent;
