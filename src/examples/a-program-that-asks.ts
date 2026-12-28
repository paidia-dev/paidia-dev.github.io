import type { ExampleContent } from "../lib/example";

const CODE = `import random

secret = random.randint(1, 20)
guess = 0
while guess != secret:
    guess = int(input("A number from 1 to 20? "))
    if secret > guess:
        print("More.")
    if guess > secret:
        print("Less.")
print("Yes!")`;

export default {
  description:
    "A Python program that asks for a number and waits for the reader's answer, again and again, until it is right.",
  play: { id: "guess", language: "python", code: CODE, untested: true },
  tries: [
    ["play", "Press Run: the program asks, and waits for you"],
    ["corner-down-left", "Type a number below the output, then press Enter"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python playground untested
${CODE}
\`\`\``,
    },
  ],
  note: 'Python can wait in Chrome and Edge from version 137, Firefox from 153 and Safari from 27. For older browsers add <code>inputs="stdin"</code>: the reader then writes the answers into a field before they press Run.',
  docs: ["input-and-files"],
} satisfies ExampleContent;
