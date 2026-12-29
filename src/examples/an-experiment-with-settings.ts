import type { ExampleContent } from "../lib/example";

export const CODE = `// GHZ state: three entangled qubits
OPENQASM 3;
include "stdgates.inc";

qubit[3] q;
h q[0];
cx q[0], q[1];
cx q[1], q[2];
bit[3] result = measure q;`;
/** What the page sets, by the output's id. The fields begin with it. */
export const ARGS = { run: { shots: 1000, noise: 5 } };

export default {
  description:
    "A quantum circuit with a field for each setting of its simulation: the number of shots, the noise and the random seed.",
  tries: [
    ["sliders-horizontal", "Set the noise to 0 and press Run: only 000 and 111 are measured"],
    ["dices", "Set Random numbers to 0: each run gives other counts"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="openqasm" tabs="run" inputs precompute>
  <pre><code>${CODE}</code></pre>
  <template data-args>${JSON.stringify(ARGS)}</template>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import ghz from "./ghz.qasm?raw"; // the file's text, with Vite

const args = { run: { shots: 1000, noise: 5 } };

export function Experiment() {
  return <Playground language="openqasm" tabs="run" inputs args={args} defaultValue={ghz} />;
}`,
    },
  ],
  note: `The language says which settings it has. One of your own can <a href="/docs/guide/#parameters">declare any</a>: a seed, a step size, a choice.`,
  docs: ["input-and-files"],
} satisfies ExampleContent;
