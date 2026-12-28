import type { ExampleContent } from "../lib/example";

export const ARTICLE = {
  title: "Coffee at night",
  before:
    "A cup of coffee has about 95 mg of caffeine. Five hours later\nhalf of it is still there. When is less than 10 mg left?",
  code: `caffeine = 95
hours = 0
while caffeine > 10:
    caffeine = caffeine / 2
    hours = hours + 5
print(f"After {hours} hours: {caffeine:.0f} mg")`,
  after: "And if you drink two cups? Change the 95 and run it again.",
};
const { title, before, code, after } = ARTICLE;

export default {
  description:
    "A paragraph, then a Python program that the reader can change and run, then the text goes on.",
  tries: [
    ["pencil-line", "Change the 95 to 190 and press Run"],
    ["zap", "The result is there before anybody presses Run"],
    ["download", "Python is downloaded on the first Run, not before"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<h2>${title}</h2>
<p>${before}</p>
<paidia-playground language="python" precompute>
  <pre><code>${code}</code></pre>
</paidia-playground>
<p>${after}</p>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `## ${title}

${before}

\`\`\`python playground precompute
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
        ${before.replace("\n", "\n        ")}
      </p>
      <Playground language="python" defaultValue={caffeine} />
      <p>${after}</p>
    </article>
  );
}`,
    },
  ],
  docs: ["first-playground", "results-before-run"],
} satisfies ExampleContent;
