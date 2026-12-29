import type { ExampleContent } from "../lib/example";

export const PROGRAM = `id = \\x. x;
two = \\f. \\x. f (f x);
two id`;
export const TOOLBAR = "examples run stop";

export default {
  description:
    "A language from a paper that readers try without installing it: its programs in a menu, its evaluation step by step, and what the elaborator makes of the code beside it.",
  wide: true,
  tries: [
    ["list", "Choose a program under Examples, as your readers would choose one of the paper's"],
    ["footprints", "Open Reduction and go through the evaluation a step at a time"],
    ["pencil", "Click into the code and change it: the term without names follows"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/paidia/element/static.css">
<link rel="stylesheet" href="/demo.css">
<script type="module" src="/paidia/element/define.js"></script>

<div class="demo">
  <paidia-playground id="term" language="lambda-template"
    tabs="run trace" toolbar="${TOOLBAR}" start="focus">
    <pre><code>${PROGRAM}</code></pre>
  </paidia-playground>
  <section aria-labelledby="core">
    <h2 id="core">Without names</h2>
    <paidia-output for="term" output="debruijn"></paidia-output>
  </section>
</div>`,
    },
    {
      name: "demo.css",
      language: "css",
      code: `/* Side by side where both have 24rem, else one below the other. */
.demo {
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(min(24rem, 100%), 1fr));
  gap: 1rem;
  align-items: start;
}
.demo > * {
  margin: 0;
}`,
    },
    {
      name: "server.ts",
      language: "ts",
      code: `// Your language's server: a function for each output that source.json declares.
import { serve, traceItem } from "@paidia/worker";
import { expand, parse, show, step } from "./lambda.ts";

serve({
  name: "lambda-template",
  produce: {
    // The evaluation as one result: the reader moves through its steps.
    trace({ document }) {
      const steps = [];
      let term = expand(parse(document.text));
      if (!term) return "ok";
      while (term && steps.length < 1000) {
        const items = [{ kind: "text/plain", data: show(term) }];
        steps.push({ title: \`step \${steps.length + 1}\`, items });
        term = step(term);
      }
      return { status: "ok", items: [traceItem(steps, term !== undefined)] };
    },
    // And run, debruijn and the others of the template.
  },
});`,
    },
    {
      name: "Terminal",
      language: "sh",
      code: `# Your language as a package, from the template
npm run build
npm run check

# Beside the paper's page, on any static host
npx paidia site public/paidia --base /paidia/ dist`,
    },
  ],
  note: "The λ-calculus of the template stands in for your language. A first demo needs a short grammar and one output; errors in the code, hover and completion can come later. For a blind review, look for names in the package: its <code>name</code>, <code>license</code> and examples are readable.",
  docs: ["guide", "outputs"],
} satisfies ExampleContent;
