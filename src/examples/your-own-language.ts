import type { ExampleContent } from "../lib/example";

// The framework's template of a language, templates/typescript/. Its source.json and its server
// are shown short, with one output, no hover and no completion.
const PROGRAM = `-- Church booleans
true = \\x. \\y. x;
false = \\x. \\y. y;
not = \\b. b false true;
not true`;

export default {
  description:
    "The λ-calculus from Paidia's template: the commands to copy it, its description, its server and its page.",
  play: {
    id: "terms",
    language: "lambda-template",
    code: PROGRAM,
    tabs: "run trace",
    start: "edit",
  },
  tries: [
    ["delete", "Delete a dot: the editor marks the error"],
    ["footprints", "Press Run, then open Reduction to go through the steps"],
    ["wand-sparkles", "The template defines the colours, the errors and the results"],
  ],
  sources: [
    {
      name: "Terminal",
      language: "sh",
      code: `mkdir my-language && cd my-language
nix flake init -t github:paidia-dev/paidia#typescript
npm install
npm run build
npm run check

# The language on a site of yours
npx paidia site public/paidia --base /paidia/ dist

# Without Nix, copy the directory templates/typescript
# from github.com/paidia-dev/paidia`,
    },
    {
      name: "source.json",
      language: "json",
      code: `{
  "$schema": "https://paidia-dev.github.io/schemas/source.v1.json",
  "id": "lambda-template",
  "name": "λ-calculus",
  "version": "1.0.0",
  "license": "0BSD AND (MIT OR Apache-2.0)",
  "extensions": [".lam"],
  "grammar": {
    "scopeName": "source.lambda-template",
    "path": "lambda-template.tmLanguage.json"
  },
  "workers": [
    {
      "id": "server",
      "serves": ["lsp", "outputs"],
      "variants": [
        {
          "runtime": "js",
          "entry": "server.js",
          "files": ["server.js"],
          "policy": "plain"
        }
      ]
    }
  ],
  "outputs": [
    {
      "id": "run",
      "title": "Normal form",
      "triggers": ["run"],
      "kinds": ["text/x-ansi"]
    }
  ],
  "examples": [
    { "name": "Identity", "path": "examples/identity.lam" }
  ]
}`,
    },
    {
      name: "server.ts",
      language: "ts",
      code: `// src/server.ts, with the one output of the source.json beside it.
// The template has more: hover, completion and other outputs.
import { positionAt } from "@paidia/protocol";
import { serve } from "@paidia/worker";
// Your language: here its parser and its evaluator.
import { expand, ParseError, parse, show, step } from "./lambda.ts";

serve({
  name: "lambda-template",

  // The editor underlines what this returns, as the reader types.
  diagnose({ text }) {
    try {
      parse(text);
      return [];
    } catch (error) {
      if (!(error instanceof ParseError)) throw error;
      const { from, to } = error.span;
      const range = {
        start: positionAt(text, from),
        end: positionAt(text, to),
      };
      return [{ range, severity: 1, message: error.message }];
    }
  },

  produce: {
    // The output with the id "run": the reader pressed Run.
    run({ document, print }) {
      let term = expand(parse(document.text));
      for (let steps = 0; term && steps < 1000; steps++) {
        const next = step(term);
        if (!next) {
          print("stdout", \`\${show(term)}\\n\`);
          return "ok";
        }
        term = next;
      }
      print("stderr", "No normal form within 1000 steps.\\n");
      return "error";
    },
  },
});`,
    },
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/paidia/element/static.css">
<script type="module" src="/paidia/element/define.js"></script>

<paidia-playground id="terms" language="lambda-template"
  tabs="run trace" start="edit">
  <pre><code>${PROGRAM}</code></pre>
</paidia-playground>`,
    },
  ],
  note: "An interpreter in JavaScript or TypeScript runs without changes. One in another language needs a WebAssembly build or a server.",
  docs: ["guide", "protocol"],
} satisfies ExampleContent;
