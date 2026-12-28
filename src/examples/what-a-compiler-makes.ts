import type { ExampleContent } from "../lib/example";

export const PROGRAM = `#include <stdio.h>

static int sum(int n) {
  int total = 0;
  for (int i = 1; i <= n; i++)
    total += i;
  return total;
}

int main(void) {
  printf("%d\\n", sum(100));
}`;

export default {
  description:
    "C code and the LLVM IR that Clang makes of it, side by side: the compiler runs in the browser and answers as the reader types.",
  tries: [
    ["calculator", "Look for 5050: Clang did the sum, and no loop is left"],
    ["repeat", "Write volatile before int total, and the loop has to stay"],
    ["mouse-pointer-click", "Click a line of C to see what became of it"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/compiler.css">

<paidia-playground id="sum" language="c" tabs="llvm-ir"
  toolbar="default -run" start="focus" precompute>
  <pre><code>${PROGRAM.replaceAll("<", "&lt;")}</code></pre>
</paidia-playground>`,
    },
    {
      name: "compiler.css",
      language: "css",
      code: `/* The output stands beside the code where there is room. */
#sum {
  container-type: inline-size;
}
@container (min-width: 760px) {
  #sum::part(root) {
    display: grid;
    grid-template: auto auto minmax(8rem, 1fr) / 2fr 3fr;
  }
  #sum::part(toolbar) {
    grid-column: 1 / -1;
  }
  #sum::part(editor) {
    grid-area: 2 / 1 / 4;
  }
  #sum::part(tabs) {
    grid-area: 2 / 2;
  }
  #sum::part(output) {
    grid-area: 3 / 2 / span 8;
  }
}`,
    },
    {
      name: "Others",
      language: "html",
      code: `<!-- C also has tabs="wasm": its WebAssembly. -->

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
