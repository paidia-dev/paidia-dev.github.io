import type { ExampleContent } from "../lib/example";

const START = `# Caesar cipher: decode a text whose letters
# were shifted three places forward.
def decode(text):
    plain = ""
    for letter in text:
        if letter != " ":
            letter = chr(ord(letter) - 3)
        plain += letter
    return plain

print(decode("wkh txlfn eurzq ira"))`;
const TESTS = `def test_shifts_letters_back():
    assert decode("def") == "abc"
def test_keeps_spaces():
    assert decode("d d") == "a a"
def test_wraps_from_a_to_z():
    assert decode("abc") == "xyz"`;
const HINTS = [
  "x, y and z are encoded as a, b and c.",
  "With `% 26` the positions wrap around from a to z.",
];
const SOLUTION = START.replace(
  "chr(ord(letter) - 3)",
  'chr((ord(letter) - ord("a") - 3) % 26 + ord("a"))',
);

export default {
  description:
    "A Python exercise with hidden tests, hints and a solution. The reader presses Check and sees which tests pass.",
  play: {
    id: "caesar",
    language: "python",
    tabs: "run check",
    code: START,
    tests: TESTS,
    hints: HINTS,
    solution: SOLUTION,
  },
  tries: [
    ["play", "Press Run: the last letter of the message is wrong"],
    ["list-checks", "Press Check: two hidden tests pass and one fails"],
    ["eye", "Press Solution to see the corrected line"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="caesar" language="python" tabs="run check">
  <pre><code>${START}</code></pre>
  <template data-tests>
${TESTS}
  </template>
${HINTS.map((hint) => `  <template data-hint>${hint}</template>`).join("\n")}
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

${HINTS.map((hint) => `\`\`\`python hint\n${hint}\n\`\`\``).join("\n\n")}

\`\`\`python solution
${SOLUTION}
\`\`\`

\`\`\`python playground tabs="run check"
${START}
\`\`\``,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { hints, solution, start, tests } from "./caesar.ts";

export function Caesar() {
  return (
    <Playground
      id="caesar"
      language="python"
      tabs="run check"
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
