import type { ExampleContent } from "../lib/example";
import js from "./files/answer.js?raw";

/** What a model answered, as Markdown. */
export const ANSWER = `A dictionary counts the words:

\`\`\`python
text = "to be or not to be"
count = {}
for word in text.split():
    count[word] = count.get(word, 0) + 1
print(count)
\`\`\`

Each word is a key, and its number the value.`;

export default {
  description:
    "The answer of an AI, with its code as a playground. The page knows that the code is not its own, and nothing of it runs before the reader presses Run.",
  tries: [
    ["bot", "The page turns the code in an answer into a playground"],
    ["square-play", "Only your press of Run starts it"],
    ["ban", "Before that no script of the page can: try the button"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<div id="answer">${ANSWER}</div>
<script type="module" src="/answer.js"></script>`,
    },
    { name: "answer.js", language: "js", code: js },
  ],
  docs: ["sandbox", "scripts"],
} satisfies ExampleContent;
