import type { ExampleContent } from "../lib/example";

const START = `def leap(year):
    return year % 4 == 0 and year % 100 != 0`;
const TESTS = `def test_2024():
    assert leap(2024)
def test_1900():
    assert not leap(1900)
def test_2000():
    assert leap(2000)`;
const HINT = "What is special about a year that 400 divides?";
const SOLUTION = `def leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)`;

export default {
  description:
    "A Python exercise with hidden tests, a hint and a solution. The reader presses Check and sees which tests pass.",
  play: {
    id: "leap",
    language: "python",
    code: START,
    tests: TESTS,
    hints: [HINT],
    solution: SOLUTION,
  },
  tries: [
    ["list-checks", "Check runs tests that the reader does not see"],
    ["lightbulb", "Hints open one at a time"],
    ["eye", "Solution shows the changed lines"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="leap" language="python">
  <pre><code>${START}</code></pre>
  <template data-tests>
${TESTS}
  </template>
  <template data-hint>${HINT}</template>
  <template data-solution>
${SOLUTION}
  </template>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python tests
${TESTS}
\`\`\`

\`\`\`python hint
${HINT}
\`\`\`

\`\`\`python solution
${SOLUTION}
\`\`\`

\`\`\`python playground
${START}
\`\`\``,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { hints, solution, start, tests } from "./leap.ts";

export function Leap() {
  return (
    <Playground
      id="leap"
      language="python"
      defaultValue={start}
      tests={tests}
      hints={hints}
      solution={solution}
    />
  );
}`,
    },
  ],
  note: "The tests and the solution are in the page's source. For a grade, run the tests on your server.",
  docs: ["exercises"],
} satisfies ExampleContent;
