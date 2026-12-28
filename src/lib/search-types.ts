/** The shape of /search.json, between the build (lib/search-index.ts) and the dialog (islands/Search.tsx). */
export interface Entry {
  title: string;
  /** The icon's name in `icons`. */
  icon: string;
  /** What it is: "Example", "Language", … */
  kind: string;
  /** Other words that people type for it. */
  words: string;
  /** How much it is lifted: more for what many look for. */
  weight: number;
  href: string;
  /** The title is a word of code. */
  code?: boolean;
}

export interface SearchIndex {
  entries: readonly Entry[];
  /** The entries shown before anything is typed. */
  often: readonly number[];
  /** What is inside each icon's <svg>. */
  icons: Readonly<Record<string, string>>;
}
