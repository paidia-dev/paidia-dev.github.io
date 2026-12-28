import type { ExampleContent } from "../lib/example";
import { languageOf, sizeOf } from "../lib/languages";

export const PROOF = `Lemma add_zero : forall n : nat, n + 0 = n.
Proof.
  intros n.
  induction n as [| k IH].
  - reflexivity.
  - simpl. rewrite IH. reflexivity.
Qed.`;
export const TOOLBAR = "step-back step reset";

const size = sizeOf(languageOf("rocq").runMegabytes ?? 0);

export default {
  description:
    "A Rocq proof that the reader goes through a sentence at a time. The goals of each step are in the site, so nothing is downloaded.",
  tries: [
    ["chevron-right", "Step goes on by a sentence and shows what is left to prove"],
    ["zap", "The build wrote every goal, so the steps download no Rocq"],
    ["pencil", `Change the proof, and Rocq itself checks it (${size})`],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="add-zero" language="rocq" tabs="goals"
  toolbar="${TOOLBAR}" data-build="states">
  <pre><code>${PROOF.replaceAll("<", "&lt;")}</code></pre>
</paidia-playground>

<!-- After your site is built, this writes the goals beside its pages:
  npx paidia pages public public/paidia
-->`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`rocq playground id="add-zero" tabs="goals" toolbar="${TOOLBAR}" states
${PROOF}
\`\`\`

<!-- A fence may name the buttons where the site allows it. In Astro:
  paidia({ dir: "playgrounds", allow: ["toolbar"] })
-->`,
    },
    {
      name: "The first goal",
      language: "js",
      code: `// A script of your site: the proof opens where there is something
// to see, not before its first sentence.
const proof = document.querySelector("#add-zero");
const playground = await proof.ready;
const steps = await playground.feature("steps");
await steps.step({ line: 2, character: 11 });`,
    },
  ],
  docs: ["outputs"],
} satisfies ExampleContent;
