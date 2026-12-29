import type { ExampleContent } from "../lib/example";

const LIBRARY = `BARS = "▁▂▃▄▅▆▇█"


def spark(numbers):
    """Return the numbers as a sparkline."""
    step = max(numbers) / 7
    return "".join(BARS[round(n / step)] for n in numbers)


def progress(done, whole, width=20):
    """Return a progress bar with its percentage."""
    full = round(width * done / whole)
    return "█" * full + "░" * (width - full) + f" {done / whole:.0%}"`;

/** The examples of the page, in reading order (your-library-in-every-example.astro draws them). */
export const EXAMPLES = [
  {
    id: "spark",
    code: `from bars import spark

steps = [4200, 8100, 3900, 12400, 6000, 9800, 2100]
print("Steps this week:", spark(steps))`,
  },
  {
    id: "progress",
    code: `from bars import progress

print("Pages:", progress(212, 320))`,
  },
] as const;

/** An example with the library as a file beside it, in the notation of the notes. */
export const withLibrary = (code: string) =>
  `# @filename: bars.py\n${LIBRARY}\n# @filename: main.py\n${code}`;

export default {
  description:
    "Every example in the documentation of a library can import the library, and the reader can open its source.",
  tries: [
    ["file-code", "Open bars.py above the code to read the source of the library"],
    ["pencil", "Type progress( in an example: the editor shows its parameters"],
  ],
  sources: [
    {
      name: "index.html",
      language: "html",
      code: `${EXAMPLES.map(
        ({ code }) => `<paidia-playground class="bars" language="python" tabs="run">
  <pre><code>${code}</code></pre>
</paidia-playground>`,
      ).join("\n")}
<script type="module" src="/library.js"></script>`,
    },
    {
      name: "library.js",
      language: "js",
      code: `const answer = await fetch("/bars.py");
const files = [{ name: "bars.py", text: await answer.text() }];

for (const playground of document.querySelectorAll(".bars")) {
  playground.files = files;
}`,
    },
    { name: "bars.py", language: "python", code: LIBRARY },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import bars from "./bars.py?raw"; // the file's text, with Vite

const files = [{ name: "bars.py", text: bars }];

export function Example({ code }: { code: string }) {
  return <Playground language="python" tabs="run" defaultValue={code} files={files} />;
}`,
    },
  ],
  note: 'Published packages such as NumPy are not files beside the code: a site that is built with Nix <a href="https://github.com/paidia-dev/languages/blob/main/docs/nix.md#add-libraries">adds them to the language</a>.',
  docs: ["input-and-files"],
} satisfies ExampleContent;
