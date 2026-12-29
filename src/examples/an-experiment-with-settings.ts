import type { ExampleContent } from "../lib/example";

export const CODE = `OPENQASM 3;
include "stdgates.inc";

// Two qubits that always agree. Do they, with noise?
qubit[2] q;
h q[0];
cx q[0], q[1];
bit[2] c = measure q;`;
/** What the page sets, by the output's id. The fields begin with it. */
export const ARGS = { run: { shots: 1000, noise: 5 } };

export default {
  description:
    "A quantum program with a field for each setting: the number of runs, the noise, and the random numbers.",
  tries: [
    ["sliders-horizontal", "Set the noise to 0, or to 50, and press Run"],
    ["dices", "Change Random numbers: each number stands for a sample of its own"],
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
import bell from "./bell.qasm?raw"; // the file's text, with Vite

const args = { run: { shots: 1000, noise: 5 } };

export function Experiment() {
  return <Playground language="openqasm" tabs="run" inputs args={args} defaultValue={bell} />;
}`,
    },
  ],
  note: `The language says which settings it has. One of your own can <a href="/docs/guide/#parameters">declare any</a>: a seed, a step size, a choice.`,
  docs: ["input-and-files"],
} satisfies ExampleContent;
