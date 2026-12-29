import type { ExampleContent } from "../lib/example";

const CODE = `# Guess a number with binary search
low, high = 1, 100
print(f"Think of a number from {low} to {high}.")
while low < high:
    middle = (low + high) // 2
    answer = input(f"Is it greater than {middle}? ")
    if answer.lower().startswith("y"):
        low = middle + 1
    else:
        high = middle
print(f"Your number is {low}.")`;

export default {
  description:
    "A Python program that asks questions with input() and waits for the reader's answers. It guesses a number from 1 to 100 in at most seven questions.",
  play: { id: "guess", language: "python", tabs: "run", code: CODE, untested: true },
  tries: [
    ["play", "Press Run, think of a number and answer yes or no"],
    ["corner-down-left", "Type the answer below the output and press Enter"],
    ["pencil-line", "Set high to 1000: at most ten questions are needed"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" tabs="run">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python playground tabs="run" untested
${CODE}
\`\`\``,
    },
  ],
  note: 'Python can wait in Chrome and Edge from version 137, Firefox from 153 and Safari from 27. For older browsers add <code>inputs="stdin"</code>: the reader then types all answers into a field before pressing Run.',
  docs: ["input-and-files"],
} satisfies ExampleContent;
