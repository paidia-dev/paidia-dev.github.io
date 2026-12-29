import type { ExampleContent } from "../lib/example";
import { programFills, SITES } from "../lib/sites";

const PROGRAM = `for n in range(1, 6):
    print(n, "times", n, "is", n * n)`;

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
    <title>One file</title>
    ${headWith(languages)}
  </head>
  <body>
${body}
  </body>
</html>`;

export default {
  description:
    "A page that is one HTML file: Paidia and Python come from a CDN, and each file is checked by its hash.",
  play: { id: "squares", language: "python", code: PROGRAM },
  tries: [
    ["file-code", "The page is one file, with nothing to install or build"],
    ["fingerprint-pattern", "A file that is not the one named by its hash does not run"],
    ["download", "The CDN sends Python once the reader presses Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: page(["python"], `    <pre><code class="language-python">${PROGRAM}</code></pre>`),
    },
    {
      name: "Two languages",
      language: "html",
      code: page(
        ["python", "sql"],
        `    <pre><code class="language-python">${PROGRAM}</code></pre>
    <pre><code class="language-sql">SELECT 6 * 7;</code></pre>`,
      ),
    },
  ],
  noteUnderProgram: true,
  note: "This site's own policy allows no other host, so the playground above comes from this site. The source is a page of your own, which takes the same files from the CDN.",
  docs: ["cdn"],
} satisfies ExampleContent;
