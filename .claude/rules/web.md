---
paths:
  - "src/**"
  - "astro.config.ts"
  - "tsconfig.json"
  - "biome.json"
  - "playwright.config.ts"
  - "tests/**"
---

# The site's code

Versions are newer than most training data: Astro 7.5, TypeScript 6, Tailwind 4.3, Solid 2.0
(`islands.md`), Vitest 5, Playwright 1.65, `@paidia/*` 1.0 (`package-lock.json`). Check an API in
`node_modules/<pkg>/**/*.d.ts` before using it from memory. Paidia's documents are in
`.cache/framework/docs/`: `elements.md` for the elements and their API, `styling.md`, `fences.md`.

## Pages

- **A playground is `<Play>`** (`components/Play.astro`): Paidia's own Astro component with this
  site's toolbar. A group is `<paidia-tabs>`. The integration (`astro.config.ts`) loads the
  elements on a page that has one, adds what they need to the policy, and runs every program once.
- **One copy of Paidia per page**: a second copy does not start (`two-copies`). A page script
  imports only types from `@paidia/core/element`.
- **No `style` attribute, no inline script or style that Astro does not hash.** Page scripts are
  modules in `src/lib/ui/`, imported by a `<script>` in the page. An island is for state that a
  plain module would make hard to follow: the search is one.
- **Without scripts** a page shows its programs, their results and no control that does nothing
  (class `only-scripts`).
- **The policy** (`astro.config.ts`, `security.csp`) is `default-src 'none'`. Never
  `'unsafe-eval'` or `'wasm-unsafe-eval'` in it.
- **Words are data where they repeat:** the lists of `src/lib/` feed the pages, the search and
  `/llms.txt`. No number of languages, no size and no version is typed: `languages.ts` reads them.

## Style

- **Tokens** (`src/styles/tokens.css`) name every colour, as `light-dark(<day>, <night>)`. Lime is
  a ground with navy on it, never text or a line on white; orange is decoration.
- **CSS is in layers**, named first in each page's head (`src/lib/layers.ts`). A component's
  `<style>` puts its rules in `@layer components`.
- **A page is a container** (`page`): sizes are `cqi`, breakpoints `@container page`, at 40, 62.5,
  77.5 and 112.5 rem. A tile's or a group's own content asks its own container.
- **Playgrounds** are styled in `src/styles/playground.css` alone: a preset (`--pgt-*`), sizes
  (`--pg-*`), parts. In a page's `<style>` a playground made by `Play.astro` is reached with
  `:global(#id)::part(…)`. A height is said with Paidia's variables
  (`--pg-tab-height`, `--pg-output-min-height`), which also hold before the editor stands there; a
  rule for a part needs its twin for the static copy (`:not(:state(mounted))`).
  `tests/stability.spec.ts` compares the two.

## Docs

`src/lib/docs.ts` renders the framework's documents from `.cache/framework` (the flake input), cut
and joined as `docs-list.ts` says, with links rewritten to this site. Every chapter of a document
for the framework's users must have its place in the list: a unit test fails for one that has none.

- **A text of the site's own** is in `src/content/*.md`, named as a source like the framework's. A
  fence's word after its language is the file's name above the code (`html index.html`); two fences
  with `[HTML]` and `[Markdown]` become tabs; `> [!NOTE]` is a note; a paragraph that is only a link
  to an example is that example, live; a table with an empty head is a list of names.
- **What cutting makes wrong** ("below" for what is on another page, an introduction that repeats
  the summary) is mended in `src/lib/docs-mends.ts`, by the sentence. A mend that fits nothing fails
  the build: after an update of `paidia`, look at the document and write the mend anew or drop it.
- **A page that goes** gets a line in `RENAMED` (its Markdown copy) and in `src/lib/redirects.ts`.

## Tests

- **Playwright runs against the built site** (`SITE_DIR`, default `dist`), served with no
  headers, as Pages serves it. `tests/fixtures.ts` fails a test when the policy blocks anything.
- **`KINDS` of `tests/site.ts`** names a page of each kind: accessibility and the check of every
  width run on them. Add one for a new kind of page.
- **Playgrounds draw their editors when scrolled into view:** `ready()` of `tests/helpers.ts`
  scrolls first.
- **CI's machine is several times slower:** a test waits for each step by itself, not once for all of
  them. `started()` of `tests/helpers.ts` waits for an engine: a result that the build recorded is there before
  it, so neither its text nor `settled("run")` says that a program ran. `locator.all()` waits for nothing.
- The check runs the tests tagged `@first` before the others, which start only once those pass:
  tag what a slow machine or a new framework breaks most often.
- Run the browser tests in the background (`e2e`, minutes), never in a pipe that hides the
  exit status.
