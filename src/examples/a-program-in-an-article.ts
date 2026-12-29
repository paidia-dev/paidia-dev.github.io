import type { ExampleContent } from "../lib/example";

export const ARTICLE = {
  title: "Caffeine in the body",
  before: `A cup of coffee contains about 95 mg of caffeine. The body
breaks down half of it in about five hours. This program
calculates the amount from 9:00 to midnight, after one cup
at 9:00 and one at 15:00.`,
  code: `cups = {9: 95, 15: 95}  # hour: mg

caffeine = 0
for hour in range(9, 25):
    caffeine *= 0.5 ** (1 / 5)
    caffeine += cups.get(hour, 0)
    bar = "█" * round(caffeine / 8)
    print(f"{hour:>2}:00 {bar} {caffeine:.0f} mg")`,
  after: "About 39 mg are left at midnight, more than a can of cola has.",
};
const { title, before, code, after } = ARTICLE;

export default {
  description:
    "An article on caffeine with a Python program in the middle of its text, which the reader can change and run.",
  tries: [
    ["pencil-line", "Change 15 to 12 and press Run: less caffeine is left at midnight"],
    ["zap", "The result is part of the page and shows before the first run"],
    ["download", "Python is downloaded when you press Run for the first time"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<h2>${title}</h2>
<p>${before}</p>
<paidia-playground language="python" tabs="run" precompute>
  <pre><code>${code}</code></pre>
</paidia-playground>
<p>${after}</p>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `## ${title}

${before}

\`\`\`python playground tabs="run" precompute
${code}
\`\`\`

${after}`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { caffeine } from "./programs.ts";

export function Coffee() {
  return (
    <article>
      <h2>${title}</h2>
      <p>
        ${before.replaceAll("\n", "\n        ")}
      </p>
      <Playground language="python" tabs="run" defaultValue={caffeine} />
      <p>${after}</p>
    </article>
  );
}`,
    },
  ],
  docs: ["first-playground", "results-before-run"],
} satisfies ExampleContent;
