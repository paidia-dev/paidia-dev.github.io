import type { ExampleContent } from "../lib/example";

const CODE = `# Insertion sort
numbers = [5, 2, 4, 1, 3]
for i in range(1, len(numbers)):
    number = numbers[i]
    while i > 0 and numbers[i - 1] > number:
        numbers[i] = numbers[i - 1]
        i -= 1
    numbers[i] = number
print(numbers)`;

export default {
  description:
    "A Python program that the reader goes through one step at a time, forward and back. A drawing shows the list and the variables at each step.",
  play: { id: "sort", language: "python", tabs: "diagram", code: CODE, precompute: true },
  tries: [
    [
      "footprints",
      "Press Next: the drawing shows the list after each line. This downloads no Python",
    ],
    ["highlighter", "The current line is marked in the code, and the changed value in the drawing"],
    ["pencil-line", "Change the numbers and press Run to step through the new sort"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="python" tabs="diagram" precompute>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`python playground tabs="diagram" precompute
${CODE}
\`\`\``,
    },
  ],
  note: `Assembly languages have steps too, with registers and the stack: <a href="/languages/riscv/">RISC-V</a>, <a href="/languages/mips/">MIPS</a>, <a href="/languages/arm64/">ARM</a> and <a href="/languages/x86-64/">x86-64</a>.`,
  docs: ["outputs", "results-before-run"],
} satisfies ExampleContent;
