/**
 * The documents of /docs/, in their groups and in reading order. Each is made
 * of whole documents of the framework or of chapters of them (lib/docs.ts), so
 * that a page answers one question. `words` are what people may type to find it.
 */

/** Chapters of one of the framework's documents: all of it, or the `## ` headings named. */
export interface Source {
  file: string;
  chapters?: readonly string[];
}

export interface Doc {
  slug: string;
  title: string;
  /** One sentence: what the reader finds. */
  summary: string;
  words: string;
  from: readonly Source[];
}

export interface DocGroup {
  title: string;
  icon: string;
  docs: readonly Doc[];
}

const playgrounds = (...chapters: string[]): Source => ({ file: "docs/playgrounds.md", chapters });

export const DOC_GROUPS: readonly DocGroup[] = [
  {
    title: "Start",
    icon: "square-play",
    docs: [
      {
        slug: "first-playground",
        title: "First playground",
        summary: "Install Paidia, build the languages, and put a playground on a page.",
        words: "install setup getting started quickstart sites configure",
        from: [{ file: "docs/sites.md" }],
      },
      {
        slug: "course",
        title: "A course from start to host",
        summary: "A whole site with Astro, step by step, up to its host.",
        words: "astro teaching tutorial",
        from: [{ file: "docs/course.md" }],
      },
      {
        slug: "moving",
        title: "Move from another tool",
        summary: "What replaces what you have now.",
        words: "migrating thebe sandpack monaco codemirror jupyter",
        from: [{ file: "docs/migrating.md" }],
      },
    ],
  },
  {
    title: "Use",
    icon: "sliders-horizontal",
    docs: [
      {
        slug: "editor",
        title: "The editor",
        summary: "What the editor shows, its keys, and how to show less.",
        words: "keys completion hover diagnostics vim full screen reset undo",
        from: [playgrounds("The editor", "Show less", "What can be turned off")],
      },
      {
        slug: "exercises",
        title: "Exercises",
        summary:
          "An exercise has tests that the reader does not see. They press Check and learn which ones pass.",
        words: "check tests hint solution quiz",
        from: [playgrounds("Exercises")],
      },
      {
        slug: "outputs",
        title: "Outputs",
        summary: "Where results stand, and results that are pictures, pages, steps and proofs.",
        words: "table picture tree text html chart animation proof steps marks",
        from: [
          playgrounds(
            "Outputs apart, marks and comparisons",
            "An output that is a web page",
            "A program that moves",
            "The steps of a run",
            "Proof states",
          ),
        ],
      },
      {
        slug: "input-and-files",
        title: "Input and files",
        summary: "Programs that read input, arguments and files, the reader's own among them.",
        words: "stdin argv csv upload slider live form",
        from: [
          playgrounds(
            "Input",
            "Run again as the reader types",
            "Files beside the code",
            "Code in a form",
          ),
        ],
      },
      {
        slug: "notebooks",
        title: "Notebooks and hidden code",
        summary: "Cells that build on earlier ones, and code that runs without being shown.",
        words: "cells depends-on setup prelude session jupyter",
        from: [playgrounds("Cells that build on earlier cells", "Hidden code")],
      },
      {
        slug: "tabs",
        title: "Tabs",
        summary: "Several playgrounds in one place, one shown at a time.",
        words: "group sync versions",
        from: [playgrounds("Several playgrounds in tabs")],
      },
      {
        slug: "save-and-share",
        title: "Save and share",
        summary: "Keep a reader's code in their browser, and give it a link.",
        words: "storage link share permalink localstorage",
        from: [playgrounds("Keep the reader's code", "Share the reader's code")],
      },
      {
        slug: "results-before-run",
        title: "Results before Run",
        summary: "Outputs that the build computes, so that they stand in the page from the start.",
        words: "precompute build static view",
        from: [playgrounds("The static view")],
      },
      {
        slug: "fences",
        title: "Markdown fences",
        summary: "How a code block in Markdown says that it is a playground.",
        words: "fence mdx markdown notes code blocks upgrade",
        from: [
          { file: "docs/fences.md" },
          playgrounds("Notes on lines", "Code blocks that become playgrounds"),
        ],
      },
      {
        slug: "styling",
        title: "Look and themes",
        summary: "Your colours, fonts and buttons, and twelve presets.",
        words: "styling css tokens dark mode preset colours theme parts",
        from: [{ file: "docs/styling.md" }],
      },
      {
        slug: "page-language",
        title: "Other languages of the page",
        summary: "Playgrounds on a page that is not in English, and words of your own.",
        words: "translation locale i18n strings japanese german",
        from: [
          playgrounds("Languages of the page"),
          { file: "docs/styling.md", chapters: ["Strings and languages"] },
        ],
      },
      {
        slug: "scripts",
        title: "From a script",
        summary: "Buttons of your own, events, and playgrounds with no element.",
        words: "javascript api model events control button run",
        from: [
          playgrounds("Buttons of your own", "Events, and the end of a run"),
          { file: "docs/model.md" },
        ],
      },
      {
        slug: "shared-text",
        title: "Several people, one program",
        summary: "A text that several people edit at the same time.",
        words: "yjs collaboration realtime",
        from: [{ file: "docs/shared.md" }],
      },
    ],
  },
  {
    title: "Frameworks",
    icon: "blocks",
    docs: [
      {
        slug: "frameworks",
        title: "React, Vue, Svelte and others",
        summary: "A component for React, Preact, Vue, Svelte, Solid and Angular.",
        words: "solid preact angular wrapper component npm",
        from: [{ file: "docs/frameworks.md" }],
      },
      {
        slug: "astro",
        title: "Astro",
        summary: "The integration, its options and its component.",
        words: "integration mdx",
        from: [{ file: "docs/frameworks.md", chapters: ["Astro and the Markdown plugins"] }],
      },
      {
        slug: "generators",
        title: "Docusaurus, MkDocs, Hugo",
        summary: "Playgrounds in the site builders that make documentation.",
        words: "generator sphinx jekyll vitepress",
        from: [{ file: "docs/generators.md" }],
      },
      {
        slug: "server-frameworks",
        title: "Django, Rails, Phoenix",
        summary: "Pages that a server writes.",
        words: "laravel flask whitenoise headers htmx turbo",
        from: [{ file: "docs/server-frameworks.md" }],
      },
      {
        slug: "cdn",
        title: "From a CDN",
        summary: "A playground with no build and no files of your own.",
        words: "jsdelivr no build import map",
        from: [{ file: "docs/cdn.md" }],
      },
      {
        slug: "framed-embed",
        title: "On somebody else's page",
        summary: "A playground in a frame, for pages that you do not control.",
        words: "iframe embed notion moodle",
        from: [{ file: "docs/framed-embed.md" }],
      },
    ],
  },
  {
    title: "Host",
    icon: "cloud",
    docs: [
      {
        slug: "building",
        title: "Build the languages",
        summary: "The directory that a page's playgrounds come from, with npm or with Nix.",
        words: "directory paidia site nix",
        from: [{ file: "docs/building.md" }],
      },
      {
        slug: "hosts",
        title: "Headers for your host",
        summary: "What each host must send, and what one without headers gives up.",
        words: "csp headers nginx caddy netlify cloudflare apache github pages",
        from: [{ file: "docs/hosts.md" }],
      },
      {
        slug: "sandbox",
        title: "The sandbox",
        summary: "What a reader's program can and cannot do on your page.",
        words: "security safe isolation network",
        from: [{ file: "docs/sandbox.md" }],
      },
      {
        slug: "remote",
        title: "A server for languages",
        summary: "Run engines on your own server, for languages that no browser runs.",
        words: "remote lean jail",
        from: [{ file: "docs/remote.md" }],
      },
      {
        slug: "troubleshooting",
        title: "When it does not work",
        summary: "What you see, why, and what to do.",
        words: "troubleshooting error problem broken debug offline",
        from: [{ file: "docs/troubleshooting.md" }],
      },
    ],
  },
  {
    title: "Languages",
    icon: "braces",
    docs: [
      {
        slug: "guide",
        title: "Add your own",
        summary: "Make a language playable: a grammar and a worker.",
        words: "guide template lsp grammar own language new",
        from: [{ file: "docs/guide.md" }],
      },
      {
        slug: "protocol",
        title: "The protocol",
        summary: "What a language package and the page say to each other.",
        words: "json-rpc lsp manifest",
        from: [{ file: "docs/protocol.md" }],
      },
    ],
  },
  {
    title: "Look up",
    icon: "book-open",
    docs: [
      {
        slug: "elements",
        title: "Elements and attributes",
        summary: "Every attribute, property, method, event and part of the four elements.",
        words: "api reference paidia-playground paidia-output paidia-control paidia-tabs",
        from: [{ file: "docs/elements.md" }],
      },
      {
        slug: "cli",
        title: "The paidia command",
        summary: "What the command does, and its options.",
        words: "cli terminal",
        from: [{ file: "docs/cli.md" }],
      },
      {
        slug: "accessibility",
        title: "Accessibility",
        summary: "What the playgrounds do for every reader, and what is left to you.",
        words: "wcag screen reader keyboard",
        from: [{ file: "docs/accessibility.md" }],
      },
      {
        slug: "browsers",
        title: "Browsers and phones",
        summary: "The oldest browsers, and what differs in which.",
        words: "mobile phone tablet safari firefox chrome support",
        from: [{ file: "docs/browsers.md" }],
      },
      {
        slug: "sizes",
        title: "Sizes",
        summary: "What a page loads, and when.",
        words: "kb performance bytes",
        from: [{ file: "docs/sizes.md" }],
      },
    ],
  },
];

export const DOCS = DOC_GROUPS.flatMap((group) => group.docs);
