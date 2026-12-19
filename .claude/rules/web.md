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
(`islands.md`), Vitest 5, Playwright 1.64 (`package-lock.json`). Check an API in
`node_modules/<pkg>/**/*.d.ts` before using it from memory. The framework's elements and
their API are in `.cache/framework/docs/elements.md`.

## Pages

- **Static, `client:only="solid-js"` islands.** The playgrounds themselves are the
  framework's custom elements (`<paidia-playground>`), written as HTML (`components/Pg.astro`).
  `layouts/Base.astro` loads the element script at the end of the body: the policy's `<meta>`
  must come first in the head (the `csp` check).
- **One copy of Paidia per page**: a second copy does not start (`two-copies`). A page whose
  bundle loads the elements (an island's `@paidia/solid`, `@paidia/core/element/define` in a
  page script) passes `elements={false}`; every other page with playgrounds keeps the layout's
  script tag and imports nothing of Paidia but types. A Markdown fence writes no tag
  (`script: false` in `astro.config.ts`): its page loads the elements itself.
- **No `style` attribute, no inline script or style that Astro does not hash.** Page scripts
  are modules in `src/lib/`, imported by a `<script>` in the page.
- **The policy** (`astro.config.ts`, `security.csp`) is `default-src 'none'`; the framework
  needs `img-src blob:`, `connect-src 'self'` and `frame-src 'self'`. Never `'unsafe-eval'`
  or `'wasm-unsafe-eval'` in it.
- **Styling is Tailwind 4 tokens** (`src/styles/tokens.css`) and plain CSS (`app.css`,
  `docs.css`); colours are `light-dark()` pairs. The playground is styled through its `--pg-*`
  properties (`.cache/framework/docs/styling.md`).
- **Words are data where they repeat.** The demos (slug, title, summary, decisions) are in
  `src/lib/site.ts`; the demos index, the home page, the pager and `/llms.txt` read it.

## Docs

`src/lib/docs.ts` renders the framework's documents from `.cache/framework` (the flake input)
with `satteri`, rewriting links to this site, and `src/pages/docs/` serves them as HTML and as
Markdown. Code is highlighted into classes (`sh-*` in `docs.css`).

## Tests

- **Playwright runs against the built site** (`SITE_DIR`, default `dist`), served with no
  headers, as Pages serves it. `tests/fixtures.ts` fails a test when the policy blocks
  anything. Every island and demo has a test that drives it; the languages page runs every
  language for real.
- **Playgrounds draw their editors when scrolled into view:** `tests/helpers.ts` `ready()`
  scrolls first.
- The check runs the tests tagged `@first` before the others, which start only once those pass:
  tag what a slow machine or a new framework breaks most often.
- Run the browser tests in the background (`e2e`, minutes), never in a pipe that hides the
  exit status.
