import type { ExampleContent } from "../lib/example";

export const CODE = `# 3! by recursion: each call keeps its number on the stack.
        li   a0, 3
        call fact
        li   a7, 1          # print a0
        ecall
        li   a7, 10         # end
        ecall

fact:   addi sp, sp, -8
        sw   ra, 4(sp)      # where to go on afterwards
        sw   a0, 0(sp)
        addi a0, a0, -1
        beqz a0, last
        call fact
        lw   t0, 0(sp)
        mul  a0, a0, t0
        j    back
last:   li   a0, 1
back:   lw   ra, 4(sp)
        addi sp, sp, 8
        ret`;

export default {
  description:
    "A RISC-V program that the reader goes through one instruction at a time, forward and back, with the registers and the stack after each.",
  wide: true,
  tries: [
    ["footprints", "Press Next, and see each call put its number on the stack"],
    ["highlighter", "The instruction is marked in the code, and what it changed in the registers"],
    ["pencil-line", "Change 3 to 4 and press Run: the stack grows higher"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/steps.css">
<div class="steps">
  <paidia-playground id="fact" language="riscv" tabs="none" autorun>
    <pre><code>${CODE}</code></pre>
  </paidia-playground>
  <paidia-output for="fact" output="steps"></paidia-output>
</div>`,
    },
    {
      name: "steps.css",
      language: "css",
      code: `.steps {
  display: grid;
  gap: 1rem;
}
.steps > * {
  margin: 0;
}
@media (min-width: 60rem) {
  .steps {
    grid-template-columns: 1fr 1fr;
  }
}`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`riscv playground tabs="steps" autorun
${CODE}
\`\`\``,
    },
  ],
  note: `The assembly of <a href="/languages/mips/">MIPS</a>, <a href="/languages/arm64/">ARM</a> and <a href="/languages/x86-64/">x86-64</a> has such steps too.`,
  docs: ["outputs"],
} satisfies ExampleContent;
