import type { ExampleContent } from "../lib/example";

const PROGRAM = `import sys

version = sys.version.split()[0]
print("Hello from GitHub Pages")
print("Python", version, "runs in your browser")`;

export default {
  description:
    "A Python playground on GitHub Pages, which sends no headers: the page, and the workflow that builds and deploys it.",
  play: { id: "hello", language: "python", code: PROGRAM },
  tries: [
    ["globe", "This page is on GitHub Pages too. Press Run"],
    ["server-off", "The program runs in the browser, so files are all you host"],
    ["shield-check", "The page carries its policy itself, first in its head"],
  ],
  sources: [
    {
      name: "public/index.html",
      language: "html",
      code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <meta http-equiv="Content-Security-Policy"
      content="default-src 'self'; script-src 'self';
        style-src 'self'; connect-src 'self';
        frame-src 'self'; img-src 'self' blob:">
    <meta name="viewport" content="width=device-width">
    <title>Hello</title>
    <link rel="stylesheet" href="paidia/element/static.css">
    <script type="module" src="paidia/element/define.js"></script>
  </head>
  <body>
    <paidia-playground id="hello" language="python">
      <pre><code>${PROGRAM}</code></pre>
    </paidia-playground>
  </body>
</html>`,
    },
    {
      name: "pages.yml",
      language: "yaml",
      code: `# .github/workflows/pages.yml
# In the repository's settings: Pages, Source, GitHub Actions.
# On your machine, once, for package.json and its lock file:
#   npm install @paidia/core @paidia/lang-python
name: Pages
on:
  push:
    branches: [main]
permissions:
  contents: read
  pages: write
  id-token: write
jobs:
  deploy:
    runs-on: ubuntu-latest
    environment:
      name: github-pages
      url: \${{ steps.deployment.outputs.page_url }}
    steps:
      - uses: actions/checkout@v7
      - uses: actions/setup-node@v7
        with:
          node-version: 24
      - run: npm ci
      - run: >-
          npx paidia site public/paidia --base /paidia/
          node_modules/@paidia/lang-python
      - run: npx paidia verify public --base /paidia/ --host none
      - uses: actions/upload-pages-artifact@v5
        with:
          path: public
      - id: deployment
        uses: actions/deploy-pages@v5`,
    },
    {
      name: "Astro",
      language: "js",
      code: `// astro.config.mjs: the integration writes the policy's sources
// and puts the policy first in each page
import paidia from "@paidia/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://name.github.io",
  security: { csp: true },
  integrations: [
    paidia({ dir: "playgrounds", base: "/paidia/", host: "none" }),
  ],
});`,
    },
  ],
  noteUnderProgram: true,
  note: `GitHub Pages lets a site send no headers of its own. The sandbox holds without them, and <a href="/about/">a few other protections are missing</a>.`,
  docs: ["hosts", "course"],
} satisfies ExampleContent;
