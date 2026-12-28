/** What the pages and the generated files share: names, addresses, the header's and the footer's links. */

export const SITE = "https://paidia-dev.github.io";
export const FRAMEWORK_REPO = "https://github.com/paidia-dev/paidia";
export const LANGUAGES_REPO = "https://github.com/paidia-dev/languages";
export const SITE_REPO = "https://github.com/paidia-dev/paidia-dev.github.io";
export const NPM_ORG = "https://www.npmjs.com/org/paidia";

export interface Link {
  href: string;
  label: string;
  icon?: string;
}

/** The header's three sections. */
export const NAV: readonly (Link & { icon: string })[] = [
  { href: "/examples/", label: "Examples", icon: "shapes" },
  { href: "/languages/", label: "Languages", icon: "braces" },
  { href: "/docs/", label: "Docs", icon: "book-open" },
];

export const FOOTER: readonly { title: string; links: readonly Link[] }[] = [
  {
    title: "Use it",
    links: [
      { href: "/start/", label: "Add to your site" },
      { href: "/examples/", label: "Examples" },
      { href: "/languages/", label: "Languages" },
    ],
  },
  {
    title: "Look up",
    links: [
      { href: "/docs/", label: "Documentation" },
      { href: "/docs/elements/", label: "Elements and attributes" },
      { href: "/docs/sandbox/", label: "The sandbox" },
    ],
  },
  {
    title: "Project",
    links: [
      { href: FRAMEWORK_REPO, label: "Paidia on GitHub" },
      { href: LANGUAGES_REPO, label: "Languages on GitHub" },
      { href: NPM_ORG, label: "Packages on npm" },
    ],
  },
  {
    title: "For AI tools",
    links: [
      { href: "/llms.txt", label: "llms.txt" },
      { href: "/about/#markdown", label: "Each page as Markdown" },
    ],
  },
];

/** What the host changes, in every page's footer; /about/ has the facts behind it. */
export const HOSTING_NOTE =
  "Hosted on GitHub Pages: it sends no security headers, so a few extra protections are missing.";
