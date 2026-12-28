/**
 * What the search finds: kinds of site, examples, languages, documents, and
 * the attributes of <paidia-playground>. Written once, as /search.json, which
 * the dialog fetches when it opens (islands/Search.tsx).
 */
import { DOC_GROUPS } from "./docs-list";
import { EXAMPLE_GROUPS } from "./examples";
import { iconBodies } from "./icons";
import { allLanguages } from "./languages";
import type { Entry, SearchIndex } from "./search-types";
import { SITES } from "./sites";

/** Other names that people type for a language. */
const ALSO: Record<string, string> = {
  csharp: "csharp dotnet c sharp",
  fsharp: "fsharp dotnet f sharp",
  cpp: "cpp cplusplus",
  shell: "bash sh terminal",
  rocq: "coq",
  "rocq-server": "coq ssreflect mathcomp",
  typst: "latex",
  sql: "sqlite database postgres mysql",
  python: "pyodide numpy",
  javascript: "js node",
  typescript: "ts",
  clojurescript: "clojure",
  go: "golang",
  wat: "wasm wat",
  sml: "sml",
};

const ATTRIBUTES =
  "language precompute live share storage editor toolbar tabs depends-on markers readonly autorun label load wrap".split(
    " ",
  );

/** Shown before anything is typed. */
const OFTEN = [
  "Add it to an HTML page",
  "Add it to React",
  "An exercise that checks itself",
  "A program in an article",
  "Python",
  "First playground",
];

export function searchIndex(): SearchIndex {
  const entries: Entry[] = [
    ...SITES.map((site) => ({
      title: `Add it to ${site.phrase}`,
      icon: "plus",
      kind: "Add to your site",
      words: `${site.id} install setup ${site.group}`,
      weight: site.popular ? 3 : 2,
      href: `/start/?site=${site.id}`,
    })),
    ...EXAMPLE_GROUPS.flatMap((group, g) =>
      group.examples.map((example, n) => ({
        title: example.title,
        icon: example.icon,
        kind: "Example",
        words: `${example.words} ${group.title} ${example.language}`,
        weight: g < 3 ? 3 - n * 0.2 : 1.4,
        href: `/examples/${example.slug}/`,
      })),
    ),
    ...allLanguages().map((language) => ({
      title: language.name,
      icon: "braces",
      kind: "Language",
      words:
        `${ALSO[language.id] ?? ""} ${language.id} ${language.fullName} ${language.engine} ${language.kinds.join(" ")}`.trim(),
      // Who types another name of a language wants the language, before an example in it.
      weight: 4.5 - language.tier,
      href: language.megabytes === undefined ? "/docs/remote/" : `/languages/${language.id}/`,
    })),
    ...DOC_GROUPS.flatMap((group) =>
      group.docs.map((doc) => ({
        title: doc.title,
        icon: "book-open",
        kind: "Docs",
        words: `${doc.words} ${group.title}`,
        weight: 2,
        href: `/docs/${doc.slug}/`,
      })),
    ),
    ...ATTRIBUTES.map((name) => ({
      title: name,
      icon: "code-xml",
      kind: "Attribute",
      words: "attribute paidia-playground",
      weight: 0.6,
      href: "/docs/elements/#attributes",
      code: true,
    })),
  ];
  return {
    entries,
    often: OFTEN.map((title) => entries.findIndex((entry) => entry.title === title)),
    icons: iconBodies(entries.map((entry) => entry.icon)),
  };
}
