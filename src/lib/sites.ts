/**
 * How to add Paidia to a kind of site, step by step, and what its host needs:
 * the pages / and /start/ show it (components/Steps.astro). Each step follows
 * the framework's documents: sites.md, frameworks.md, generators.md, cdn.md
 * and hosts.md.
 *
 * A code names the reader's languages by words in capitals (lib/fills.ts, and
 * `programFills` below), and the folder of their pages (`SITE_DIRECTORY`). The
 * build writes Python and an HTML page's in their place, and lib/ui/planner.ts
 * what the reader chose.
 */
import { createHash } from "node:crypto";
import { readFileSync } from "node:fs";
import { join } from "node:path";
import cdnHashes from "./cdn-hashes.json";

export interface Step {
  title: string;
  /** The file it goes into, or "Terminal". */
  file: string;
  language: string;
  code: string;
}

export interface Site {
  id: string;
  name: string;
  /** The search finds it as "Add it to …". */
  phrase: string;
  group: "Pages" | "Apps" | "Site builders";
  /** One of the eight on the front page. */
  popular: boolean;
  /**
   * The folder of the finished pages, which a host serves with Paidia's
   * directory in it. A page without one gets no steps for a host.
   */
  out?: string;
  steps: readonly Step[];
}

export interface Host {
  id: string;
  name: string;
  step: Step;
  tip?: string;
}

/** A program of one line for each language that has one; it stands in the code of the steps. */
const HELLO: Record<string, string> = {
  python: 'print("Hello")',
  javascript: 'console.log("Hello");',
  typescript: 'console.log("Hello");',
  sql: "SELECT 'Hello';",
  html: "<h1>Hello</h1>",
  css: "body { color: teal; }",
  php: '<?php echo "Hello";',
  ruby: 'puts "Hello"',
  r: 'cat("Hello")',
  shell: 'echo "Hello"',
  haskell: 'main = putStrLn "Hello"',
  scala: '@main def hello() = println("Hello")',
  dart: 'void main() => print("Hello");',
  elixir: 'IO.puts("Hello")',
  lua: 'print("Hello")',
  ocaml: 'print_endline "Hello"',
  fsharp: 'printfn "Hello"',
  clojurescript: '(println "Hello")',
  nix: '"Hello"',
  scheme: '(display "Hello")',
  typst: "= Hello",
  jq: '"Hello"',
  "common-lisp": '(print "Hello")',
  forth: '." Hello"',
  sml: 'print "Hello";',
  uiua: '&p "Hello"',
  lambda: "(λx. x) y",
  dot: "digraph { you -> world }",
  d2: "you -> world: hello",
  glsl: "void mainImage(out vec4 c, in vec2 p) { c = vec4(p / iResolution.xy, 1.0, 1.0); }",
  "latex-math": "a^2 + b^2 = c^2",
  chess: "1. e4 e5",
  messageformat: "Hello {$name}!",
  smiles: "CCO Ethanol",
  ink: "Hello! -> END",
  english: "Helo world.",
  alphatex: "C4.4 E4 G4 C5",
};

/** What the first language alone writes into a step's code: a program, the program as a script's string and in HTML, its line for a CDN. */
export const programFills = (id: string): Record<string, string> => {
  const hello = HELLO[id] ?? "…";
  const pinned = (cdnHashes as Record<string, { version: string; integrity: string }>)[id];
  return {
    HELLO_PROGRAM: hello,
    HELLO_STRING: `'${hello.replaceAll("'", "\\'")}'`,
    HELLO_MARKUP: hello.replaceAll("&", "&amp;").replaceAll("<", "&lt;"),
    CDN_SOURCE: pinned
      ? `https://cdn.jsdelivr.net/npm/@paidia/lang-${id}@${pinned.version}/cdn/ ${pinned.integrity}`
      : "",
  };
};

/** The installed @paidia/core: the steps with a CDN name its version and the hashes of its files. */
const core = join(process.cwd(), "node_modules/@paidia/core");
export const VERSION = (
  JSON.parse(readFileSync(join(core, "package.json"), "utf8")) as { version: string }
).version;
const integrity = (file: string) =>
  `sha384-${createHash("sha384")
    .update(readFileSync(join(core, "cdn", file)))
    .digest("base64")}`;

const install = (wrapper: string, directory: string): Step => ({
  title: "Install",
  file: "Terminal",
  language: "sh",
  code: `npm install @paidia/core${wrapper && ` @paidia/${wrapper}`} LANGUAGE_PACKAGES
npx paidia site ${directory} LANGUAGE_DIRECTORIES`,
});
const component = (file: string, language: string, code: string): Step => ({
  title: "Use the component",
  file,
  language,
  code,
});
const TAGS = `<link rel="stylesheet" href="/paidia/element/static.css">
<script type="module" src="/paidia/element/define.js"></script>`;
const upgrade = (selector: string) => `<link rel="stylesheet" href="/paidia/element/static.css">
<script type="module" src="/paidia/element/define.js"
  data-upgrade="${selector}"></script>`;
const DEFAULT_BLOCKS = "pre > code[class*='language-']";
const fence = (file: string, words = " playground"): Step => ({
  title: "Write a fence",
  file,
  language: "md",
  code: `\`\`\`LANGUAGE_ID${words}\nHELLO_PROGRAM\n\`\`\``,
});

const CDN = "https://cdn.jsdelivr.net/npm/@paidia/core@";

/** The languages that need a site to switch something on, and what it is (components/Setting.astro). */
export const SETTINGS: Record<string, { what: string; flag: string; more: string }> = {
  glsl: {
    what: "On your site the picture stands still until you let programs draw while they run.",
    flag: "--canvas on",
    more: "/docs/sandbox/#canvas",
  },
  "python-manim": {
    what: "On your site the animations play once you let this package draw.",
    flag: "--renderers python-manim",
    more: "/docs/sandbox/#renderers",
  },
};

export const SITES: readonly Site[] = [
  {
    id: "html",
    name: "HTML page",
    phrase: "an HTML page",
    group: "Pages",
    popular: true,
    out: "public",
    steps: [
      install("", "public/paidia --base /paidia/"),
      {
        title: "Paste into the page",
        file: "public/index.html",
        language: "html",
        code: `${TAGS}

<paidia-playground language="LANGUAGE_ID">
  <pre><code>HELLO_MARKUP</code></pre>
</paidia-playground>`,
      },
      {
        title: "Open it",
        file: "Terminal",
        language: "sh",
        code: "python3 -m http.server -d public",
      },
    ],
  },
  {
    id: "react",
    name: "React",
    phrase: "React",
    group: "Apps",
    popular: true,
    out: "dist",
    steps: [
      install("react", "public/paidia --base /paidia/"),
      component(
        "Lesson.jsx",
        "jsx",
        `import { Playground } from "@paidia/react";
import { useState } from "react";

export function Lesson() {
  const [code, setCode] = useState(HELLO_STRING);
  return <Playground language="LANGUAGE_ID" value={code} onChange={setCode} />;
}`,
      ),
    ],
  },
  {
    id: "vue",
    name: "Vue",
    phrase: "Vue",
    group: "Apps",
    popular: true,
    out: "dist",
    steps: [
      install("vue", "public/paidia --base /paidia/"),
      component(
        "Lesson.vue",
        "vue",
        `<script setup>
import { ref } from "vue";
import { Playground } from "@paidia/vue";
const code = ref(HELLO_STRING);
</script>

<template>
  <Playground language="LANGUAGE_ID" v-model="code" />
</template>`,
      ),
    ],
  },
  {
    id: "astro",
    name: "Astro",
    phrase: "Astro",
    group: "Site builders",
    popular: true,
    out: "dist",
    steps: [
      install("astro", "playgrounds"),
      {
        title: "Add the integration",
        file: "astro.config.mjs",
        language: "js",
        code: `import paidia from "@paidia/astro";
import { defineConfig } from "astro/config";

export default defineConfig({
  integrations: [paidia({ dir: "playgrounds", base: "/paidia/" })],
});`,
      },
      fence("index.md"),
    ],
  },
  {
    id: "svelte",
    name: "Svelte",
    phrase: "Svelte",
    group: "Apps",
    popular: true,
    out: "build",
    steps: [
      install("svelte", "static/paidia --base /paidia/"),
      component(
        "Lesson.svelte",
        "svelte",
        `<script>
  import { Playground } from "@paidia/svelte";
  let code = $state(HELLO_STRING);
</script>

<Playground language="LANGUAGE_ID" bind:value={code} />`,
      ),
    ],
  },
  {
    id: "angular",
    name: "Angular",
    phrase: "Angular",
    group: "Apps",
    popular: true,
    out: "dist/my-app/browser",
    steps: [
      install("angular", "public/paidia --base /paidia/"),
      component(
        "lesson.ts",
        "ts",
        `import { Component, signal } from "@angular/core";
import { Playground } from "@paidia/angular";

@Component({
  selector: "app-lesson",
  imports: [Playground],
  template: \`<paidia-playground language="LANGUAGE_ID" [(value)]="code" />\`,
})
export class Lesson {
  readonly code = signal(HELLO_STRING);
}`,
      ),
    ],
  },
  {
    id: "docusaurus",
    name: "Docusaurus",
    phrase: "Docusaurus",
    group: "Site builders",
    popular: true,
    out: "build",
    steps: [
      install("", "static/paidia --base /paidia/"),
      {
        title: "Add the plugin",
        file: "docusaurus.config.js",
        language: "js",
        code: `import { remarkPlaygrounds } from "@paidia/core/remark";

const playgrounds = { dir: "static/paidia", base: "/paidia/", script: false };

export default {
  // your configuration, and:
  scripts: [{ src: "/paidia/element/define.js", type: "module" }],
  stylesheets: ["/paidia/element/static.css"],
  presets: [
    ["classic", { docs: { beforeDefaultRemarkPlugins: [[remarkPlaygrounds, playgrounds]] } }],
  ],
};`,
      },
      fence("lesson.md"),
    ],
  },
  {
    id: "mkdocs",
    name: "MkDocs",
    phrase: "MkDocs",
    group: "Site builders",
    popular: true,
    out: "site",
    steps: [
      {
        title: "Load the script",
        file: "overrides/main.html",
        language: "html",
        code: `{% extends "base.html" %}
{% block extrahead %}
${upgrade(DEFAULT_BLOCKS).replace(/^/gm, "  ")}
{% endblock %}`,
      },
      {
        title: "Name the directory",
        file: "mkdocs.yml",
        language: "yaml",
        code: "theme:\n  name: mkdocs\n  custom_dir: overrides",
      },
      {
        title: "Build",
        file: "Terminal",
        language: "sh",
        code: `npm install @paidia/core LANGUAGE_PACKAGES
mkdocs build
npx paidia site site/paidia --base /paidia/ LANGUAGE_DIRECTORIES`,
      },
    ],
  },
  {
    id: "hugo",
    name: "Hugo",
    phrase: "Hugo",
    group: "Site builders",
    popular: false,
    out: "public",
    steps: [
      install("", "static/paidia --base /paidia/"),
      {
        title: "Load the script",
        file: "layouts/partials/head.html",
        language: "html",
        code: upgrade(DEFAULT_BLOCKS),
      },
      fence("lesson.md", ""),
    ],
  },
  {
    id: "vitepress",
    name: "VitePress",
    phrase: "VitePress",
    group: "Site builders",
    popular: false,
    out: "docs/.vitepress/dist",
    steps: [
      install("", "docs/public/paidia --base /paidia/"),
      {
        title: "Add the plugin",
        file: "docs/.vitepress/config.js",
        language: "js",
        code: `import { playgroundsPlugin } from "@paidia/core/markdown-it";

export default {
  markdown: {
    config: (md) => md.use(playgroundsPlugin, { dir: "docs/public/paidia", base: "/paidia/" }),
  },
};`,
      },
      fence("lesson.md"),
    ],
  },
  {
    id: "sphinx",
    name: "Sphinx",
    phrase: "Sphinx",
    group: "Site builders",
    popular: false,
    out: "_build/html",
    steps: [
      {
        title: "Load the script",
        file: "in <head>",
        language: "html",
        code: upgrade("div[class*='highlight-'] > .highlight > pre"),
      },
      {
        title: "Build, then add the languages",
        file: "Terminal",
        language: "sh",
        code: `npm install @paidia/core LANGUAGE_PACKAGES
make html
npx paidia site _build/html/paidia --base /paidia/ LANGUAGE_DIRECTORIES`,
      },
    ],
  },
  {
    id: "jekyll",
    name: "Jekyll",
    phrase: "Jekyll",
    group: "Site builders",
    popular: false,
    out: "_site",
    steps: [
      install("", "paidia --base /paidia/"),
      {
        title: "Load the script",
        file: "in <head>",
        language: "html",
        code: upgrade("div.highlighter-rouge pre"),
      },
      fence("lesson.md", ""),
    ],
  },
  {
    id: "solid",
    name: "Solid",
    phrase: "Solid",
    group: "Apps",
    popular: false,
    out: "dist",
    steps: [
      install("solid", "public/paidia --base /paidia/"),
      component(
        "Lesson.jsx",
        "jsx",
        `import { createSignal } from "solid-js";
import { Playground } from "@paidia/solid";

export function Lesson() {
  const [code, setCode] = createSignal(HELLO_STRING);
  return <Playground language="LANGUAGE_ID" value={code()} onInput={setCode} />;
}`,
      ),
    ],
  },
  {
    id: "preact",
    name: "Preact",
    phrase: "Preact",
    group: "Apps",
    popular: false,
    out: "dist",
    steps: [
      install("preact", "public/paidia --base /paidia/"),
      component(
        "Lesson.jsx",
        "jsx",
        `import { useState } from "preact/hooks";
import { Playground } from "@paidia/preact";

export function Lesson() {
  const [code, setCode] = useState(HELLO_STRING);
  return <Playground language="LANGUAGE_ID" value={code} onInput={setCode} />;
}`,
      ),
    ],
  },
  {
    id: "cdn",
    name: "No build (CDN)",
    phrase: "a page with no build",
    group: "Pages",
    popular: false,
    steps: [
      {
        title: "Paste into <head>",
        file: "index.html",
        language: "html",
        code: `<script type="importmap">{"imports":{"@paidia/core/":"${CDN}${VERSION}/"}}</script>
<link rel="stylesheet" crossorigin="anonymous"
  integrity="${integrity("element/static.css")}"
  href="${CDN}${VERSION}/cdn/element/static.css">
<script type="module" crossorigin="anonymous"
  integrity="${integrity("embed.js")}"
  src="${CDN}${VERSION}/cdn/embed.js"
  data-sources="CDN_SOURCE"
  data-upgrade="${DEFAULT_BLOCKS}"></script>`,
      },
      {
        title: "Write a code block",
        file: "index.html",
        language: "html",
        code: `<pre><code class="language-LANGUAGE_ID">HELLO_MARKUP</code></pre>`,
      },
    ],
  },
  {
    id: "file",
    name: "One HTML file",
    phrase: "one HTML file, with no server",
    group: "Pages",
    popular: false,
    steps: [
      {
        title: "Install",
        file: "Terminal",
        language: "sh",
        code: "npm install @paidia/core LANGUAGE_PACKAGES",
      },
      {
        title: "Write the page",
        file: "lesson.html",
        language: "html",
        code: `<!doctype html>
<html lang="en">
  <head>
    <meta charset="utf-8">
    <title>Lesson</title>
    <link rel="stylesheet" href="paidia/element/static.css">
    <script src="paidia/pack.js"></script>
    <script type="module">
      import "@paidia/core/element/define";
    </script>
  </head>
  <body>
    <paidia-playground language="LANGUAGE_ID">
      <pre><code>HELLO_MARKUP</code></pre>
    </paidia-playground>
  </body>
</html>`,
      },
      {
        title: "Make the file",
        file: "Terminal",
        language: "sh",
        code: "npx paidia pack --page lesson.html to-take-home.html LANGUAGE_DIRECTORIES",
      },
    ],
  },
];

const commit = (id: string, name: string): Host => ({
  id,
  name,
  step: {
    title: `Protect it on ${name}`,
    file: "Terminal",
    language: "sh",
    code: `npx paidia headers SITE_DIRECTORY/paidia --base /paidia/ --host ${id} --into ${id}.json
npx paidia verify SITE_DIRECTORY --base /paidia/ --host ${id}`,
  },
  tip: `The rules stand in your repository: run this again when you update Paidia, and commit ${id}.json.`,
});

/** What a page's policy must allow (the framework's docs/hosts.md, "The page's policy"). */
const POLICY =
  "script-src 'self'; style-src 'self'; connect-src 'self'; frame-src 'self'; img-src 'self' blob:";
const headers = (id: string, name: string): Host => ({
  id,
  name,
  step: {
    title: `Protect it on ${name}`,
    file: "Terminal",
    language: "sh",
    code: `npx paidia headers SITE_DIRECTORY/paidia --base /paidia/ --host ${id} >> SITE_DIRECTORY/_headers
npx paidia verify SITE_DIRECTORY --base /paidia/ --host ${id}`,
  },
});

export const HOSTS: readonly Host[] = [
  {
    id: "github",
    name: "GitHub Pages",
    step: {
      title: "Protect it on GitHub Pages",
      file: "first in <head>",
      language: "html",
      code: `<meta http-equiv="Content-Security-Policy"\n  content="${POLICY}">`,
    },
    tip: "GitHub Pages sends no headers. The sandbox still holds; a few extra protections are missing.",
  },
  headers("netlify", "Netlify"),
  headers("cloudflare", "Cloudflare"),
  commit("vercel", "Vercel"),
  commit("firebase", "Firebase"),
  {
    id: "nginx",
    name: "nginx",
    step: {
      title: "Protect it on nginx",
      file: "nginx.conf",
      language: "nginx",
      code: `add_header Content-Security-Policy "${POLICY}" always;\ninclude /srv/site/paidia/headers/nginx.conf;`,
    },
  },
  {
    id: "caddy",
    name: "Caddy",
    step: {
      title: "Protect it on Caddy",
      file: "Caddyfile",
      language: "nginx",
      code: `header Content-Security-Policy "${POLICY}"\nimport /srv/site/paidia/headers/Caddyfile`,
    },
  },
];
