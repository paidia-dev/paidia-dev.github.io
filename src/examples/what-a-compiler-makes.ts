import type { ExampleContent } from "../lib/example";

export const PROGRAM = `#include <stdio.h>

// Count the set bits (Kernighan's algorithm)
int popcount(unsigned n) {
  int count = 0;
  for (; n != 0; n &= n - 1)
    count++;
  return count;
}

int main(void) {
  printf("%d\\n", popcount(0b10110101));
}`;

export default {
  description:
    "C code and the LLVM IR that Clang generates from it, side by side. The compiler runs in the browser, and its output follows as the reader types.",
  tries: [
    ["mouse-pointer-click", "Click the loop: Clang replaced it with a single instruction, ctpop"],
    ["lightbulb", "Click printf: Clang has already computed the result, 5"],
    ["repeat", "Write volatile before int count: the loop stays"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/compiler.css">

<paidia-playground id="bits" language="c" tabs="llvm-ir"
  toolbar="default -run" start="focus" precompute>
  <pre><code>${PROGRAM.replaceAll("<", "&lt;")}</code></pre>
</paidia-playground>`,
    },
    {
      name: "compiler.css",
      language: "css",
      code: `/* The output stands beside the code where there is room. */
#bits {
  container-type: inline-size;
}
@container (min-width: 760px) {
  #bits::part(root) {
    display: grid;
    grid-template: auto auto minmax(8rem, 1fr) / 2fr 3fr;
  }
  #bits::part(toolbar) {
    grid-column: 1 / -1;
  }
  #bits::part(editor) {
    grid-area: 2 / 1 / 4;
  }
  #bits::part(tabs) {
    grid-area: 2 / 2;
  }
  #bits::part(output) {
    grid-area: 3 / 2 / span 8;
  }
}`,
    },
    {
      name: "Others",
      language: "html",
      code: `<!-- C also has tabs="wasm", for WebAssembly. -->

<paidia-playground id="types" language="typescript" tabs="js">
  <pre><code>const name: string = "Ada";
console.log(name);</code></pre>
</paidia-playground>

<paidia-playground id="square" language="go" tabs="assembly">
  <pre><code>package main

func square(n int) int { return n * n }

func main() { println(square(12)) }</code></pre>
</paidia-playground>

<paidia-playground id="count" language="lua" tabs="bytecode">
  <pre><code>for n = 1, 3 do print(n) end</code></pre>
</paidia-playground>`,
    },
  ],
  wide: true,
  docs: ["outputs", "styling"],
} satisfies ExampleContent;
