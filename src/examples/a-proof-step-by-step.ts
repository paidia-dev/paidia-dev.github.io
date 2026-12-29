import type { ExampleContent } from "../lib/example";
import { languageOf, sizeOf } from "../lib/languages";

export const PROOF = `(* Addition is commutative. *)
Theorem add_comm : forall n m : nat, n + m = m + n.
Proof.
  intros n m.
  induction n as [| n IH].
  - rewrite <- plus_n_O.
    reflexivity.
  - simpl.
    rewrite IH.
    rewrite <- plus_n_Sm.
    reflexivity.
Qed.`;
export const TOOLBAR = "step-back step reset";

const size = sizeOf(languageOf("rocq").runMegabytes ?? 0);

export default {
  description:
    "A Rocq proof that the reader goes through one step at a time. The goals of each step are part of the site, so nothing is downloaded.",
  tries: [
    ["chevron-right", "Press Step: the output shows what is left to prove"],
    ["zap", "The goals were computed when the site was built, so Rocq is not downloaded"],
    ["pencil", `Edit the proof: Rocq (${size}) is downloaded and checks it`],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="commutative" language="rocq" tabs="goals"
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
      code: `\`\`\`rocq playground id="commutative" tabs="goals" toolbar="${TOOLBAR}" states
${PROOF}
\`\`\`

<!-- A fence may name the buttons where the site allows it. In Astro:
  paidia({ dir: "playgrounds", allow: ["toolbar"] })
-->`,
    },
    {
      name: "The first goal",
      language: "js",
      code: `// A script of your site: the proof opens on its first goal.
const proof = document.querySelector("#commutative");
const playground = await proof.ready;
const steps = await playground.feature("steps");
await steps.step({ line: 2, character: 6 });`,
    },
  ],
  docs: ["outputs"],
} satisfies ExampleContent;
