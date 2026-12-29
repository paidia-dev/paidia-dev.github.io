import type { ExampleContent } from "../lib/example";

export const PROGRAM = `-- Church numerals: two times three
two = \\f. \\x. f (f x);
three = \\f. \\x. f (f (f x));
times = \\m. \\n. \\f. m (n f);
times two three`;
export const TOOLBAR = "examples run stop";

export default {
  description:
    "The language of a paper, which readers try without installing it: its example programs in a menu, the evaluation step by step, and the elaborated term beside the code.",
  wide: true,
  tries: [
    ["list", "Press Examples to choose one of the programs of the paper"],
    ["footprints", "Open Reduction to go through the evaluation step by step"],
    ["pencil", "Edit the code: the term with De Bruijn indices changes as you type"],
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
    <h2 id="core">De Bruijn indices</h2>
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
  note: "The λ-calculus of the template takes the place of your language. A first demo needs a short grammar and one output. Errors, hover and completion can come later. For a blind review, remove your name from the package: its <code>name</code>, <code>license</code> and examples are readable.",
  docs: ["guide", "outputs"],
} satisfies ExampleContent;
