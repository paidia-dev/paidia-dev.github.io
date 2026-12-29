import type { ExampleContent } from "../lib/example";

export const START = `ANIMALS = "🐀🐂🐅🐇🐉🐍🐎🐑🐒🐓🐕🐗"

def animal(year):
    return ANIMALS[0]

print(animal(2027))`;
export const TESTS = `def test_2020():
    assert animal(2020) == "🐀"
def test_2027():
    assert animal(2027) == "🐑"
def test_1955():
    assert animal(1955) == "🐑"`;
export const SOLUTION = START.replace("[0]", "[(year - 2020) % 12]");

/** The same exercise on two pages: the words around the code are the page's. */
export const PAGES = [
  {
    id: "de",
    name: "Deutsch",
    task: "Bestimme das chinesische Tierkreiszeichen eines Jahres. 2020 war das Jahr der Ratte, und der Zyklus dauert zwölf Jahre.",
    hint: "Der Rest beim Teilen durch 12 liegt immer zwischen 0 und 11.",
  },
  {
    id: "ja",
    name: "日本語",
    task: "その年の干支（えと）を求めましょう。2020年はねずみ年で、干支は12年でひと回りします。",
    hint: "12で割った余りは、0から11までをくり返します。",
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
    <paidia-playground id="animal" language="python" tabs="run check">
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
    ["list-checks", "Press Check: the results of the tests are in the page's language too"],
    ["languages", "Paidia comes in English and 27 other languages"],
    ["pencil", "You can replace any text, on the whole site or in one place"],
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
  <paidia-playground id="tier" language="python" tabs="run">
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
