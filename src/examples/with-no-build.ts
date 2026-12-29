import type { ExampleContent } from "../lib/example";
import { programFills, SITES } from "../lib/sites";

const PROGRAM = `# Paint for the walls of a room
length, width, height = 4, 3, 2.5  # metres
coats = 2

walls = 2 * (length + width) * height
litres = walls * coats / 10  # 10 m² per litre
print(f"Walls: {walls:.0f} m²")
print(f"Paint: {litres:.1f} litres")`;

// The head that /start/ shows for a page with no build, with its languages' lines filled in.
const head = SITES.find(({ id }) => id === "cdn")?.steps[0]?.code ?? "";
const sourceOf = (language: string) => programFills(language)["CDN_SOURCE"] ?? "";
const headWith = (languages: readonly string[]) =>
  head
    .replace("CDN_SOURCE", languages.map(sourceOf).join("\n    "))
    .replace(/^/gm, "    ")
    .trimStart();
const page = (languages: readonly string[], body: string) => `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta name="viewport" content="width=device-width">
    <title>Paint</title>
    ${headWith(languages)}
  </head>
  <body>
${body}
  </body>
</html>`;

export default {
  description:
    "A page in one HTML file. Paidia and Python come from a CDN, and the browser checks each file by its hash.",
  play: { id: "paint", language: "python", tabs: "run", code: PROGRAM },
  tries: [
    ["file-code", "The page is one HTML file: there is nothing to install or build"],
    ["fingerprint-pattern", "The browser refuses a file that does not match its hash"],
    ["download", "Python is downloaded from the CDN on the first Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: page(
        ["python"],
        `    <pre><code class="language-python" data-pg-tabs="run">${PROGRAM}</code></pre>`,
      ),
    },
    {
      name: "Two languages",
      language: "html",
      code: page(
        ["python", "sql"],
        `    <pre><code class="language-python" data-pg-tabs="run">${PROGRAM}</code></pre>
    <pre><code class="language-sql">SELECT 7 * 5.95 AS price;</code></pre>`,
      ),
    },
  ],
  noteUnderProgram: true,
  note: "The security policy of this site allows no other host, so the playground above loads its files from this site. The page in the source loads the same files from the CDN.",
  docs: ["cdn"],
} satisfies ExampleContent;
