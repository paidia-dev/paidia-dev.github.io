/** What the pages and the generated files (llms.txt, the indexes) share. */

export const SITE = "https://playgroundkit.github.io";
export const ORG = "https://github.com/playgroundkit";
export const FRAMEWORK_REPO = `${ORG}/code-playgrounds`;
export const LANGUAGES_REPO = `${ORG}/languages`;

export interface Demo {
  slug: string;
  title: string;
  /** One sentence: what it shows. */
  summary: string;
  /** The framework's decisions behind it (docs/plan.md). */
  decisions: string;
}

/** The demonstration pages, in reading order. */
export const DEMOS: readonly Demo[] = [
  {
    slug: "shapes",
    title: "One idea, six shapes",
    summary:
      "The same program as an editor, a notebook cell, a chat message, an exercise, a slide and a tooltip.",
    decisions: "D49, D60, D65, D66",
  },
  {
    slug: "languages",
    title: "Many languages, one interface",
    summary: "Switch the language under one idea; every language is the same element.",
    decisions: "D1, D22 to D31",
  },
  {
    slug: "beyond-text",
    title: "Outputs beyond text",
    summary: "Proof trees, countermodels, intermediate forms, tables, a typeset page.",
    decisions: "D37, D47, D56",
  },
  {
    slug: "linked",
    title: "Outputs linked to the code",
    summary: "Outputs are panes you place anywhere; hover one and the code it came from lights up.",
    decisions: "D39, D40, D52, D53",
  },
  {
    slug: "notebook",
    title: "A notebook of shared cells",
    summary:
      "Cells share one engine, a hidden setup, a folded prelude, and outputs that follow the code.",
    decisions: "D49, D63, D64",
  },
  {
    slug: "build-time",
    title: "Outputs before any script",
    summary: "The output was computed when the site was built, and shows with scripts off.",
    decisions: "D41, D56",
  },
  {
    slug: "exercises",
    title: "Exercises with hidden tests",
    summary: "Write the function; hidden tests judge it. Vim keys, saved code and share links.",
    decisions: "D49, D60, D61",
  },
  {
    slug: "frameworks",
    title: "Plain HTML, Markdown or Solid",
    summary: "One playground three ways, with the source of each beside it.",
    decisions: "D35, D55, D68, D69",
  },
  {
    slug: "safety",
    title: "Limits and containment",
    summary:
      "A run that never ends is stopped; the sandbox has no network and cannot reach this page.",
    decisions: "D5, D6, D50, D57",
  },
] as const;

export interface NavLink {
  href: string;
  label: string;
}

export const NAV: readonly NavLink[] = [
  { href: "/demos/", label: "Demos" },
  { href: "/languages/", label: "Languages" },
  { href: "/docs/", label: "Docs" },
  { href: "/about/", label: "About" },
];

/** The sentence in every page's footer; /about/ has the facts behind it. */
export const HOSTING_NOTE =
  "This site is hosted on GitHub Pages, which cannot send custom headers. The playgrounds still run sandboxed, without network access; a host that sends headers adds a few extra protections (see Hosts).";
