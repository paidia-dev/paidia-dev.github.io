/**
 * The documents of /docs/, in their groups and in reading order. Each is made
 * of whole documents of the framework, of chapters of them, and of this site's
 * own texts (lib/docs.ts), so that a page answers one question. `words` are
 * what people may type to find it.
 */

/** What a document takes from one file: all of it, or some of its chapters, which are its `## ` headings. */
export interface Source {
  /** A file of the framework (`docs/sites.md`), or one of this site (`src/content/moving.md`). */
  file: string;
  /** Only these chapters, in this order. */
  chapters?: readonly string[];
  /** All but these chapters. */
  without?: readonly string[];
  /** `false` leaves out what stands before the first chapter; a text is the heading that it gets. */
  intro?: false | string;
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

const chaptersOf =
  (file: string) =>
  (...chapters: string[]): Source => ({ file, chapters });
const playgrounds = chaptersOf("docs/playgrounds.md");
const sites = chaptersOf("docs/sites.md");

/** The part of fences.md that is for whoever sets up a site. */
const FENCES_SETUP = [
  "`allow` and `defaults`",
  "The plugins",
  "What reaches the element",
  "What a plugin writes",
  "Static HTML without a plugin",
  "The names of `@paidia/core/data`",
];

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
        from: [sites("Install", "Words on these pages", "The elements")],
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
        from: [{ file: "src/content/moving.md" }],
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
        words: "keys completion hover diagnostics vim full screen reset undo menu examples",
        from: [
          playgrounds("The editor", "Show less", "The menu of examples", "What can be turned off"),
        ],
      },
      {
        slug: "exercises",
        title: "Exercises",
        summary:
          "An exercise has tests that the reader does not see. They press Check and learn which ones pass.",
        words: "check tests hint solution quiz",
        from: [{ file: "src/content/exercises.md" }, playgrounds("Exercises")],
      },
      {
        slug: "outputs",
        title: "Outputs",
        summary:
          "Where results stand, and results that are pictures, pages, steps, sounds and proofs.",
        words:
          "table picture tree text html chart animation proof steps marks sound music audio registers state",
        from: [
          playgrounds(
            "Outputs apart, marks and comparisons",
            "An output that is a web page",
            "A program that moves",
            "The steps of a run",
            "Sounds",
            "Proof states",
          ),
        ],
      },
      {
        slug: "input-and-files",
        title: "Input and files",
        summary: "Programs that read input, arguments and files, the reader's own among them.",
        words: "stdin argv csv upload slider live form args parameters seed data-from",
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
        words: "storage link share permalink localstorage privacy cookies",
        from: [
          playgrounds("Keep the reader's code", "Share the reader's code"),
          sites("What stays in the reader's browser"),
        ],
      },
      {
        slug: "results-before-run",
        title: "Results before Run",
        summary: "Outputs that the build computes, so that they stand in the page from the start.",
        words: "precompute build static view",
        from: [
          { file: "src/content/precompute.md" },
          { file: "docs/building.md", chapters: ["A built site's pages"] },
          playgrounds("The static view"),
        ],
      },
      {
        slug: "fences",
        title: "Markdown fences",
        summary: "How a code block in Markdown says that it is a playground.",
        words: "fence mdx markdown notes code blocks upgrade",
        from: [
          { file: "docs/fences.md", without: FENCES_SETUP },
          playgrounds("Notes on lines", "Code blocks that become playgrounds"),
          { file: "docs/fences.md", chapters: FENCES_SETUP },
        ],
      },
      {
        slug: "styling",
        title: "Look and themes",
        summary: "Your colours, fonts and buttons, and twelve presets.",
        words: "styling css tokens dark mode preset colours theme parts",
        from: [{ file: "docs/styling.md", without: ["Strings and languages"] }],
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
        slug: "settings",
        title: "Settings of a site",
        summary:
          "What holds for every playground: defaults, downloads before Run, security, licences.",
        words: "configure defaults preload variant scope security untrusted content licence",
        from: [
          sites(
            "Defaults for every playground",
            "Ready before the reader gets there",
            "Which variant runs",
            "Security settings",
            "Content and configuration",
            "Licences",
          ),
        ],
      },
      {
        slug: "scripts",
        title: "From a script",
        summary: "Buttons of your own, events, and playgrounds with no element.",
        words: "javascript api model events control button run",
        from: [
          playgrounds("Buttons of your own", "Events, and the end of a run"),
          { file: "docs/model.md", intro: "The model" },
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
        from: [{ file: "docs/frameworks.md", without: ["Astro and the Markdown plugins"] }],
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
        from: [{ file: "docs/building.md", without: ["A built site's pages"] }],
      },
      {
        slug: "hosts",
        title: "Headers for your host",
        summary: "What each host must send, and what one without headers gives up.",
        words:
          "csp headers nginx caddy netlify vercel firebase cloudflare apache github pages compact size",
        from: [{ file: "docs/hosts.md" }],
      },
      {
        slug: "offline",
        title: "Without a server",
        summary: "A page that opens from a disk, one HTML file to hand out, and a desktop app.",
        words: "pack offline disk usb zip single file double click electron tauri extension",
        from: [{ file: "docs/offline.md" }],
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
        words: "remote lean jail websocket",
        from: [{ file: "docs/remote.md" }],
      },
      {
        slug: "troubleshooting",
        title: "When it does not work",
        summary: "What you see, why, and what to do.",
        words: "troubleshooting error problem broken debug",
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
        from: [{ file: "src/content/sizes.md" }, { file: "docs/sizes.md", intro: false }],
      },
    ],
  },
];

export const DOCS = DOC_GROUPS.flatMap((group) => group.docs);

/**
 * What no page holds, by file, by chapter (`<file>#<chapter>`) or by the anchor of a heading in one, and the
 * page that says the same. A link to it leads there.
 */
export const ELSEWHERE: Readonly<Record<string, string>> = {
  // Tables of the documents, which /docs/ is.
  "docs/playgrounds.md": "/docs/",
  "docs/sites.md#All pages": "/docs/",
  "docs/sites.md": "/docs/first-playground/",
  // Whole pages to copy: the site's examples are the same, and live.
  "docs/examples.md": "/examples/",
  "docs/examples.md#a-demo-of-a-language-from-a-paper": "/examples/a-demo-for-a-paper/",
  "docs/examples.md#a-page-and-its-stylesheet": "/examples/a-web-page-beside-its-source/",
  "docs/examples.md#a-query-and-the-program-that-reads-it": "/examples/from-a-query-to-a-chart/",
  // It plays a file of the author's, which this site does not have.
  "docs/examples.md#a-recording-with-its-words":
    "https://github.com/paidia-dev/paidia/blob/main/docs/examples.md#a-recording-with-its-words",
};

/** Documents for whoever works on the framework, and old names: links lead to its repository. */
export const NOT_FOR_USERS: readonly string[] = [
  "docs/architecture.md",
  "docs/migrating.md",
  "docs/modules.md",
  "docs/plan.md",
];

/** Documents that this site had before, each with the slugs, or the file of the framework, that say the same now. */
export const RENAMED: Readonly<Record<string, readonly string[]>> = {
  overview: ["first-playground"],
  sites: ["first-playground", "settings"],
  playgrounds: [
    "editor",
    "exercises",
    "outputs",
    "input-and-files",
    "notebooks",
    "tabs",
    "save-and-share",
    "results-before-run",
    "fences",
    "page-language",
    "scripts",
  ],
  model: ["scripts"],
  // In the framework's repository alone.
  migrating: ["docs/migrating.md"],
  architecture: ["docs/architecture.md"],
};
