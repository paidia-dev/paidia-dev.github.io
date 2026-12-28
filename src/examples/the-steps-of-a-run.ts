import type { ExampleContent } from "../lib/example";

export const CODE = `# The sum of 3, 2 and 1.
        li   $t0, 3
        li   $a0, 0
loop:   add  $a0, $a0, $t0
        addi $t0, $t0, -1
        bnez $t0, loop

        li   $v0, 1     # print $a0
        syscall
        li   $v0, 10    # end
        syscall`;

export default {
  description:
    "A small MIPS program that the reader goes through one instruction at a time, forward and back, with what each step changed.",
  tries: [
    ["footprints", "Go forward and back with the buttons or the slider"],
    ["highlighter", "The instruction of each step is marked in the code"],
    ["pencil-line", "Change 3 to 5 and press Run: the loop takes more steps"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="mips" tabs="steps" autorun>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`mips playground tabs="steps" autorun
${CODE}
\`\`\``,
    },
  ],
  docs: ["outputs"],
} satisfies ExampleContent;
