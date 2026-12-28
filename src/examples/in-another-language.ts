import type { ExampleContent } from "../lib/example";

export const START = `def total(numbers):
    return 0

print(total([3, 5, 8]))`;
export const TESTS = `def test_no_numbers():
    assert total([]) == 0
def test_three_numbers():
    assert total([3, 5, 8]) == 16`;
export const SOLUTION = `def total(numbers):
    return sum(numbers)

print(total([3, 5, 8]))`;

/** The same exercise on two pages: the words around the code are the page's. */
export const PAGES = [
  {
    id: "de",
    name: "Deutsch",
    task: "Die Funktion soll alle Zahlen der Liste addieren.",
    hint: "Python hat dafür schon eine Funktion.",
  },
  {
    id: "ja",
    name: "日本語",
    task: "リストの数をすべて足す関数にしましょう。",
    hint: "Python には、そのための関数がすでにあります。",
  },
] as const;

const [german, japanese] = PAGES;
const pageIn = ({ id, name, task, hint }: (typeof PAGES)[number]) => `<!doctype html>
<html lang="${id}">
  <head>
    <meta charset="utf-8">
    <title>${name}</title>
    <link rel="stylesheet" href="/paidia/element/static.css">
    <script type="module" src="/paidia/element/define.js"></script>
  </head>
  <body>
    <p>${task}</p>
    <paidia-playground id="total" language="python">
      <pre><code>${START}</code></pre>
      <template data-tests>
${TESTS}
      </template>
      <template data-hint>${hint}</template>
      <template data-solution>
${SOLUTION}
      </template>
    </paidia-playground>
  </body>
</html>`;

export default {
  description:
    "The same Python exercise on a German and on a Japanese page: buttons, messages and tooltips follow the page's language.",
  tries: [
    ["list-checks", "Press Check: the verdict is in the page's language too"],
    ["languages", "27 languages besides English come with Paidia"],
    ["pencil", "Any word can be yours, on the whole site or in one place"],
  ],
  sources: [
    { name: "Deutsch", language: "html", code: pageIn(german) },
    { name: "日本語", language: "html", code: pageIn(japanese) },
    {
      name: "One part",
      language: "html",
      code: `<!-- On an English page: lang holds for what is in the element. -->
<section lang="de">
  <p>${german.task}</p>
  <paidia-playground id="summe" language="python">
    <pre><code>${START}</code></pre>
  </paidia-playground>
</section>`,
    },
    {
      name: "Own words",
      language: "js",
      code: `// A script of your site: the other words stay as they are.
import { configure } from "/paidia/element/define.js";

configure({
  messages: { de: { run: "Los" }, en: { run: "Go" } },
});`,
    },
  ],
  note: "What a program or a compiler prints is not translated.",
  wide: true,
  docs: ["page-language"],
} satisfies ExampleContent;
