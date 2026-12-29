/**
 * What an example's page shows: src/examples/<slug>.ts gives it as its default export
 * (`satisfies ExampleContent`), the slug being the one in lib/examples.ts. An example that is more
 * than one playground also has a component of the same name, src/examples/<slug>.astro, which is
 * drawn in the playground's place; its `play` is then left out.
 */
import type { ComponentProps } from "astro/types";
import type Play from "../components/Play.astro";

export interface Source {
  /** The tab's name: HTML, Markdown, React, or a file's name. */
  name: string;
  /** Shiki's name of the language. */
  language: string;
  code: string;
}

export interface ExampleContent {
  /** One sentence for search engines and for the lists that agents read. */
  description: string;
  /** The playground, for an example that is one. */
  play?: ComponentProps<typeof Play>;
  /** What to try, two or three short lines, each with an icon. */
  tries: readonly (readonly [icon: string, text: string])[];
  /** What a reader copies, the most common way first. It must do what the playground shows. */
  sources: readonly Source[];
  /** A limit to know about, as HTML. */
  note?: string;
  /** On a wide page the note stands under the program, where the source is the higher of the two. */
  noteUnderProgram?: boolean;
  /** The playground takes the page's full width, and the source stands below it. */
  wide?: boolean;
  /** Documents that say more: the slugs of lib/docs-list.ts. */
  docs?: readonly string[];
}
