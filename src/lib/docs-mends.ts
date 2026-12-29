/**
 * What cutting and joining the framework's documents makes wrong, by file: a sentence that points
 * to what now stands on another page, a heading that repeats the page's title, a first paragraph
 * that says what the page's summary says. `from`, up to and with `through`, gives way to `to`.
 * White space counts as one space. Each `from` has to be in its file once, so that a new version
 * of the framework fails the build here and not the reader (lib/docs.ts).
 */
export interface Mend {
  from: string;
  through?: string;
  to: string;
}

export const MENDS: Readonly<Record<string, readonly Mend[]>> = {
  "docs/sites.md": [
    {
      from: "Choose the way that fits your site. The first one is described here, the others on pages of their own.",
      to: "Choose the way that fits your site. The first one is on this page, the others have pages of their own.",
    },
    {
      from: "[playgrounds.md](playgrounds.md) has everything that a playground can do, and",
      to: "[The documentation](playgrounds.md) has everything that a playground can do, and",
    },
    {
      from: "unless the reader presses one of the controls below, nothing is kept",
      to: "unless the reader presses one of the controls in this table, nothing is kept",
    },
  ],
  "docs/course.md": [
    {
      from: "This page goes from an empty directory to a site of Markdown pages whose code runs, with an exercise that checks itself. It uses",
      to: "You start with an empty directory. At the end you have a site of Markdown pages whose code runs, with an exercise that checks itself. The site uses",
    },
    {
      from: "| [playgrounds.md](playgrounds.md) |",
      to: "| [Notebooks and hidden code](playgrounds.md#cells-that-build-on-earlier-cells), [Input and files](playgrounds.md#input) |",
    },
  ],
  "docs/playgrounds.md": [
    { from: "## The editor", to: "## How much of an editor" },
    {
      from: "`<paidia-tabs>` shows one of the playgrounds inside it at a time: the same example in several languages, or in several versions.",
      to: "Put the playgrounds inside `<paidia-tabs>`: the same example in several languages, or in several versions.",
    },
    // The first part of the page (src/content/exercises.md) has said this with the same example.
    {
      from: "## Exercises An exercise has tests that the reader does not see.",
      through: "Each language has its own way",
      to: "## In detail\n\nEach language has its own way",
    },
    { from: "### Hints and a solution", to: "### More on hints and the solution" },
  ],
  "docs/fences.md": [
    {
      from: "For somebody who writes Markdown and wants code blocks that readers can run. A code block",
      to: "A code block",
    },
    {
      from: "from [The plugins](#the-plugins) on,",
      to: "from [`allow` and `defaults`](#allow-and-defaults) on,",
    },
  ],
  "docs/styling.md": [{ from: "For whoever designs the site. A playground", to: "A playground" }],
  "docs/model.md": [
    { from: "stay with [playgrounds.md](playgrounds.md).", to: "you need none of this." },
  ],
  "docs/frameworks.md": [
    {
      from: "For somebody whose site has a build. This page shows the components for React, Preact, Vue, Svelte, Solid and Angular, the Astro integration, and what is in the npm packages. A page with no build needs none of it",
      to: "The components are for a site that has a build. A page with no build needs none of them",
    },
    {
      from: "where edits are kept ([playgrounds.md](playgrounds.md))",
      to: "where edits are kept ([Save and share](playgrounds.md#keep-the-readers-code))",
    },
  ],
  "docs/generators.md": [
    {
      from: "For somebody whose site is made from Markdown by a generator. The code fences",
      to: "The code fences",
    },
  ],
  "docs/server-frameworks.md": [
    {
      from: "For a site whose pages come from Rails, Django, ASP.NET Core, Phoenix, Laravel or the like. This page says how",
      to: "Your pages may come from ASP.NET Core, Laravel or the like as well. This page says how",
    },
  ],
  "docs/cdn.md": [
    {
      from: "For somebody whose page has no build and no playgrounds directory of its own. The page takes",
      to: "The page takes",
    },
  ],
  "docs/framed-embed.md": [
    {
      from: "For somebody whose page cannot run the elements itself: a platform",
      to: "Use it where the page cannot run the elements itself: a platform",
    },
  ],
  "docs/building.md": [
    { from: "For the author of a site. The playgrounds", to: "The playgrounds" },
    // The page says so before (src/content/precompute.md).
    {
      from: "The Astro integration does all this by itself when the site builds ([frameworks.md](frameworks.md#astro-and-the-markdown-plugins)).",
      to: "",
    },
    {
      from: "How your host serves the directory is on a page of its own, [hosts.md](hosts.md).",
      to: "How your host serves the directory is in [hosts.md](hosts.md).",
    },
  ],
  "docs/hosts.md": [
    { from: "For whoever serves a site with playgrounds. This page says", to: "This page says" },
  ],
  "docs/offline.md": [
    {
      from: "For somebody whose page is opened as a file: from a disk or a zip archive, as one HTML file that is handed in, or at a place with no network. Browsers let",
      to: "A page can be opened as a file: from a disk or a zip archive, as one HTML file that is handed in, or at a place with no network. Browsers let",
    },
  ],
  "docs/remote.md": [{ from: "For an operator. A *remote*", to: "A *remote*" }],
  "docs/troubleshooting.md": [
    {
      from: "For somebody whose playground stays plain text, shows an error or never gives a result. Find what",
      to: "Your playground stays plain text, shows an error or never gives a result? Find what",
    },
  ],
  "docs/elements.md": [
    {
      from: "The reference of the custom elements: every attribute, property, method, event, state, part, slot and command. What is not listed here is not part of the API. [sites.md](sites.md) says how to put a playground on a page, [playgrounds.md](playgrounds.md) what it can do.",
      to: "What is not listed here is not part of the API. [First playground](sites.md) says how to put a playground on a page, and [the documentation](playgrounds.md) what it can do.",
    },
  ],
  "docs/cli.md": [
    {
      from: "the later ones are left out ([playgrounds.md](playgrounds.md))",
      to: "the later ones are left out ([Notebooks](playgrounds.md#cells-that-build-on-earlier-cells))",
    },
  ],
  "docs/accessibility.md": [
    {
      from: "For a site's author who has to say how a page meets WCAG 2.2, at levels A and AA. A playground meets",
      to: "Do you have to say how a page meets WCAG 2.2, at levels A and AA? A playground meets",
    },
  ],
  "docs/browsers.md": [
    {
      from: "This page lists the oldest browsers, what a reader loses in which one, and what was measured. Every measurement",
      to: "Every measurement on this page",
    },
  ],
};
