/** What the pages and the generated files (llms.txt, the indexes) share. */

export const SITE = "https://paidia-dev.github.io";
export const ORG = "https://github.com/paidia-dev";
export const FRAMEWORK_REPO = `${ORG}/paidia`;
export const LANGUAGES_REPO = `${ORG}/languages`;

export interface Demo {
  slug: string;
  title: string;
  /** One sentence: what it shows. */
  summary: string;
  /** The framework's decisions behind it, `D49, D60` or `D22 to D31`; each links to its `docs/decisions/D<n>.md`. */
  decisions: string;
}

/** The demonstration pages, in reading order (the groups' order). */
export const DEMOS: readonly Demo[] = [
  {
    slug: "shapes",
    title: "One idea, six shapes",
    summary:
      "The same program as an editor, a notebook cell, a chat message, an exercise, a slide and a tooltip.",
    decisions: "D49, D60, D65, D66",
  },
  {
    slug: "any-width",
    title: "Any width",
    summary:
      "Drag the edge, or pick a width: the same playground wraps and scrolls inside its box, never the page.",
    decisions: "D33, D34",
  },
  {
    slug: "styling",
    title: "Styling",
    summary:
      "One playground in six complete looks, each with the CSS that makes it: custom properties, parts, and a start from nothing.",
    decisions: "D76",
  },
  {
    slug: "frameworks",
    title: "Plain HTML, Markdown or Solid",
    summary: "One playground three ways, with the source of each beside it.",
    decisions: "D35, D55, D68, D69",
  },
  {
    slug: "languages",
    title: "Many languages, one interface",
    summary: "Switch the language under one idea; every language is the same element.",
    decisions: "D1, D22 to D31",
  },
  {
    slug: "bring-your-language",
    title: "Bring your language",
    summary:
      "A language is a package: a manifest, a grammar and a worker. Here is one running beside its own files.",
    decisions: "D1, D23, D32",
  },
  {
    slug: "editor-knows",
    title: "The editor knows the language",
    summary:
      "Errors, types on hover, completion and signature help from the language's own server, and a proof assistant's goals as you edit or step.",
    decisions: "D22 to D31, D95",
  },
  {
    slug: "beyond-text",
    title: "Outputs beyond text",
    summary: "Proof trees, countermodels, intermediate forms, tables, a typeset page.",
    decisions: "D37, D47, D56, D95",
  },
  {
    slug: "linked",
    title: "Outputs linked to the code",
    summary: "Outputs are panes you place anywhere; hover one and the code it came from lights up.",
    decisions: "D39, D40, D52, D53",
  },
  {
    slug: "build-time",
    title: "Outputs before any script",
    summary: "The output was computed when the site was built, and shows with scripts off.",
    decisions: "D41, D56",
  },
  {
    slug: "notebook",
    title: "A notebook of shared cells",
    summary:
      "Cells share one engine, a hidden setup, a folded prelude, and outputs that follow the code.",
    decisions: "D49, D63, D64",
  },
  {
    slug: "exercises",
    title: "Exercises with hidden tests",
    summary: "Write the function; hidden tests judge it. Vim keys, saved code and share links.",
    decisions: "D49, D60, D61",
  },
  {
    slug: "safety",
    title: "Limits and containment",
    summary:
      "A run that never ends is stopped; the sandbox has no network and cannot reach this page.",
    decisions: "D5, D6, D50, D57",
  },
] as const;

/** The demos in named groups, by slug, in reading order within each. */
export const DEMO_GROUPS: readonly { title: string; slugs: readonly string[] }[] = [
  {
    title: "On a page",
    slugs: ["shapes", "any-width", "styling", "frameworks", "languages", "bring-your-language"],
  },
  { title: "Outputs", slugs: ["editor-knows", "beyond-text", "linked", "build-time"] },
  { title: "Teaching", slugs: ["notebook", "exercises"] },
  { title: "Trust", slugs: ["safety"] },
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
