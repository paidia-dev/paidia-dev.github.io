# Stack specification: this site's own part

This site follows the author's shared stack spec for sites: Nix-built, Astro, Solid islands,
Tailwind, Playwright, a strict Content-Security-Policy. That spec numbers its sections (§1
requirements, §2 the stack, §3 reasons, §4 the security baseline). This file holds this site's
decisions as §5.x, with each reason. Everything the spec says that no section here overrides
holds for this site.

### 5.1 Hosting on GitHub Pages, deployed from Actions: decided 2026-12-04

The author's decision: the site is the organization's page, at the root of
`https://paidia-dev.github.io/`. It overrides the spec's hosting and deploy rows (§1.5, §2)
and §3.10 (no CI).

- **Why:** the address belongs to the organization, and Pages costs nothing to operate.
- **CI deploys** (`.github/workflows/ci.yml`): every flake check runs, then `packages.default`
  is published. Actions are pinned to commit SHAs.

### 5.2 No headers: the policy is a `<meta>`, and the site says so: decided 2026-12-04

Pages cannot send custom headers. It overrides §4.1.

- **The pages' policy** is a `<meta>` written by Astro's `security.csp`, moved
  first in the head after the build (`src/lib/csp-first.ts`; the framework's check for a host
  without headers and the `csp` check, which recomputes every hash, require that order). A `<meta>` policy cannot
  carry `frame-ancestors`.
- **The framework's frames** keep their policy in a `<meta>` too; the `sandbox` attribute on the
  frame keeps it on an opaque origin: no network, no reach into the page (the framework's
  Playwright escape tests cover Chromium, Firefox and WebKit).
- **Missing without headers:** `frame-ancestors` and `sandbox` as headers, so another site
  could embed the frame documents and run code in them under `paidia-dev.github.io`: still no
  network, able to read only that origin's IndexedDB (saved programs). Pages caches each file
  for 10 minutes.
- **The footer and `/about/` say this** in plain words (`HOSTING_NOTE` in `src/lib/site.ts`).
- **Tests serve the built site with no headers** (`@paidia/core/testing`, mode `none`), so
  they see what Pages serves.
- **The framework's integration runs with `host: "none"`** (D75; `playgrounds.host = "none"` in
  the flake): it writes no `_headers` and verifies each page that holds a playground instead: its
  policy `<meta>` first in the head, with no `frame-ancestors`, `report-to`, `report-uri` or
  `sandbox`.

### 5.3 Inputs, engines and the cache: decided 2026-12-04

- `languages` is an input with no `follows`. This flake's `nixpkgs`, `flake-parts` and
  `paidia` follow the languages', so every engine, the frame and the element are the
  derivations the languages' `cache-push` puts in the public Cachix cache `paidia`
  (their L7), and the page's element is the framework version the frame was built with. The
  reverse would change every engine's hash and rebuild them for hours.
- CI reads the cache with `skipPush: true` and no token; the cache is public.
- Systems: `x86_64-linux` only. **Why:** the engines are built for it; the site is static.

### 5.4 The npm age gate: decided 2026-12-04

`.npmrc` has `min-release-age=14`. The author's temporary exception: until 2027-01-15, any
version released before 2027 may be taken (`before=2027-01-01T00:00:00Z`). On or after
2027-01-15 remove the `before=` line, the dev shell's reminder and the notes in `AGENTS.md`.
**Why:** the stack's newest majors (Astro 7, Solid 2) were released within the window.

### 5.5 Solid 2.0, `client:only` islands: decided 2026-12-04

`solid-js` and `@solidjs/web` 2.0.4 with `@astrojs/solid-js` 8.0.0, written from the skills Solid
ships (`.claude/rules/islands.md`).

- **Every island is `client:only="solid-js"`.** **Why:** the framework's Solid components
  draw an editor, which needs the browser; there is nothing to render on the server, and no
  hydration to go wrong. A `fallback` slot shows before the island loads.
- **Biome forbids Solid imports outside `.tsx`**, so the rules in `islands.md` load where Solid
  is written.

### 5.6 Docs rendered from the flake input: decided 2026-12-04

`src/lib/docs.ts` reads the README and `docs/*.md` of the `paidia` input (linked at
`.cache/framework`), renders them with `satteri` (Astro's own Markdown processor), rewrites
links between documents to this site and other repository paths to GitHub, and highlights
code with Shiki's CSS-variables theme mapped to classes.

- **Why classes:** Shiki's inline styles are `style` attributes, which the policy forbids
  (§4.4).
- **Each document is also served as Markdown** (`/docs/<name>.md`, absolute links), and
  `/llms.txt` lists them, after llmstxt.org.
- **Why from the input:** the documents are never copied, so they cannot go stale; a lock update
  moves them.

### 5.7 Design: decided 2026-12-04, restated the same day

The site is set like a well-made technical book: one text column with a firm left edge,
generous margins, quiet type, and the playgrounds as the only objects with chrome. `src/styles/tokens.css`
holds the tokens.

- **Palette**, from the logo, in a light and a dark scheme (`light-dark()`): paper white |
  navy `#0b1f4b`; ink navy | `#eef2fb`; soft ink `#4b587a` | `#aab6d6`; hairlines `#dfe3ec` |
  `#243a73`. **Lime `#c6f432` is a highlighter only**: text selection, the current item, the
  chosen button, the code linked to an output; text on it is navy. **Orange is the focus ring**
  (`#c2410c` | `#ff9b73`) and the logo. Contrast is AA in both schemes.
- **Type:** Literata (variable, with its optical-size axis; text and headings) and JetBrains
  Mono (code), from Fontsource (OFL-1.1), served from the site (`font-src 'self'`). Only the
  Latin and Greek files of Literata are used, the Latin upright one preloaded. Headings are
  semibold at their own optical size; no monospace headings. Body 18px on a 1.6 line; sizes
  follow Bringhurst's scale (14, 18, 21, 24, 36, 48, 60 px). The measure is 38rem (about 66
  characters).
- **Layout:** one block of at most 64rem, centred in the window, its text left-aligned; every
  heading, paragraph, list and playground starts at its left edge, and playgrounds, code and
  tables fill its width. Space is a multiple of one line (`--u`); a heading has more space
  above than below. No cards, pills, eyebrows, capitals, monospace labels or arrows. Links are
  ink and underlined; links alone in a list show the underline on hover and focus. Layouts are
  intrinsic (`minmax`, `flex-wrap`); the one breakpoint is the docs' rail (64rem).
- **A colour scheme switch** in the header: system, light or dark, three buttons with
  `aria-pressed`. A choice is kept in `localStorage`; an inline script in the head
  (`src/lib/theme.ts`, allowed by its hash in the policy) sets `data-theme` on `<html>` before
  the first paint. With scripts off the page follows the
  system and the group stays hidden. **Why three:** two states could not return to "follow the
  system".
- **Accessibility:** `tests/a11y.spec.ts` runs axe (WCAG 2.2 AA) over every page in both
  schemes, checks the structure (language, landmarks, one `h1`, no skipped level, the current
  item) and the keyboard path; `tests/responsive.spec.ts` sweeps every page over widths from
  320 to 2560 and a landscape phone, and requires that nothing scrolls the page sideways.
- **The playground** is styled only through its `--pg-*` properties: fonts, the palette, the
  accent (ink), the linked highlight (lime) and the comment colour (for contrast).

### 5.8 Checks beyond the spec: decided 2026-12-04

`modules/checks.nix` adds to the spec's: `links` (every internal reference and every `llms.txt`
entry exists), `pages-paths` (`404.html`, `.nojekyll`, no `_headers`), and an `e2e` check that
runs the browser tests in Chromium, Firefox and WebKit, with the languages really running. The
`csp` check skips `/paidia/`, whose frames have their own, looser policy by design.

### 5.9 The islands on the framework's wrappers: decided 2026-12-06

The languages moved to `7023df7` and the framework to `c0a025d`, where `paidia/solid` is a
wrapper generated around the element (docs/migrating.md of the framework, D127).

- **An island keeps Solid only for logic of its own:** the slides (the current slide, the arrow
  keys) and the language switcher (chips, the address) stay islands; each draws its playgrounds
  with `Playground` and `PlaygroundOutput`. The example on `/frameworks/` shows the same
  wrapper. A page that only shows a playground is the element (`components/Pg.astro`), with
  no island. **Why:** an island that only wraps the element is weight for nothing.
- **Bound by id, not by a shared model:** a slide's output is `<PlaygroundOutput for>` of its
  code's id. The program is `defaultValue`; nothing here writes it back.
- **One stylesheet import, the static view's** (`@paidia/core/static.css`): the element adopts its
  own sheet; the site restyles it through `--pg-*` properties only.

### 5.10 Nothing moves when a playground loads: decided 2026-12-06

A playground's box has its loaded height from the first paint, in every browser. **Why:** a
playground near the viewport loads as the reader scrolls (the framework's D110); a box that grew
then moved the text under the reader, and in WebKit a press in the same frame missed its button.

- **The static view is drawn:** `components/Pg.astro` writes the code as a `<pre><code>` child,
  which the framework's `static.css` draws in the editor's box (plain text it leaves undrawn).
  `styles/global.css` declares the layers' order, `paidia` after Tailwind's `base`, so the reset
  leaves that sheet's frame and padding alone.
- **The outputs' place is kept:** every playground here has outputs, and the framework leaves
  their place to the page (D80). `styles/app.css` keeps the tabs row and the empty pane until
  they are drawn, from the default sheet's tokens; a playground with no outputs says
  `tabs="none"`. An output with its toolbar (`paidia-output[controls]`) has a loaded one's
  least height, 6rem (7rem on a coarse pointer), and `paidia-items` its padding and hairlines; WebKit also never wakes an empty output at the
  edge of a clipping box.
- **Written as the framework writes it:** `Pg.astro` ends the code with exactly one line feed
  (the element drops one when it reads the `<pre>`). The layers' order declaration in
  `global.css` stays: the framework's `docs/styling.md` asks it of a Tailwind site, and without
  it the order follows the load order of the sheets, so `paidia` could land after `utilities`.
- **The framework's fix-up 8 (2026-12-07) covers what the site first added:** the static code
  does not wrap (as the editor), a static item that is only a line feed keeps its line, with
  scripts off only the first precomputed output's copy is drawn, and the default toolbar keeps
  one row down to 240 px. The two rules in `app.css` that did this are gone.
- **Proved by `tests/stability.spec.ts`:** each playground's box is the same height in the
  static HTML (no script) and after its element has loaded, in three browsers, each measured once
  the page's fonts have loaded (Literata swaps in late, and the toolbar is set in it). The home page's
  hero is measured too since the framework's `b6875bd`, whose static output copy has the loaded
  pane's height (230.5 px before and after in Chromium, Firefox and WebKit; it was 233 then 231),
  so `tests/pages.spec.ts` presses on the home page without waiting for the hero.
- **Not covered:** a tabs row that wraps on a narrow screen. On `/any-width/` the spec waits for the
  editors (2026-12-19): the framework wraps a long line between the static code and the editor, for
  about a second, so the box is 24 px taller meanwhile. A newer framework fixes it; the wait goes
  when the site is built with that.

### 5.11 The move to wave 3 of the framework: decided 2026-12-07

The languages moved to `11c9f93` and the framework to `2e29ede` (its waves 1 to 3, fix-ups 6 to 8
and the size trim).

- **Trusted Types off:** the framework runs under `require-trusted-types-for 'script';
  trusted-types paidia paidia-loader` (D122), but the pages with Solid islands (`/shapes/`,
  `/languages/`, `/frameworks/`) do not. The policy stays as it was; `tests/fixtures.ts` would
  fail every test on those pages.
  - **Tried on 2026-12-07:** the islands called Solid's `setTrustedTypesPolicy` with a policy
    `solid`, listed beside the framework's two. Every island still failed to render, in
    Chromium, Firefox and WebKit (`[astro-island] Error hydrating`, a
    `require-trusted-types-for` violation, the fallback left in place).
  - **The sinks are Astro's Solid renderer's**, not Solid's: the client of `@astrojs/solid-js`
    8.0.0 (`@astrojs/solid-js-renderer` 0.2.0, both the newest on npm that day) copies each slot
    the island hands it into an `<astro-slot>` by `innerHTML` (a `client:only` island's
    `fallback` comes as a `<template data-astro-template>`), and clears a `client:only` island
    with `innerHTML = ""` before it renders. Both assign a plain string, which only a `default`
    policy passes; the three browsers refuse the empty string too.
  - **Astro itself needs no policy:** its island element (`astro-island`, `@astrojs/runtime`
    0.1.3 in `astro` 7.4.14) and its client directives assign no sink (`import()` is not one).
    Astro's configuration reference (read 2026-12-07) accepts both directives in
    `security.csp.directives` and says nothing more of Trusted Types.
  - **What would turn it on:** a renderer that clears with `replaceChildren()` and passes the
    fallback as nodes, then Solid's call and `trusted-types paidia paidia-loader solid`. A
    `default` policy is not added: it would be asked about every string any script on the page
    assigns to a sink.
- **The site's workarounds** (5.10) were checked against the framework: the static output copy
  of a precomputed playground and the line feed now come from it; what the layout tests still
  need stays, and is listed there.
- **API:** the site's pages use `paidia-output controls` and no input fields; nothing else of
  the wave's changes shows on a page.

### 5.12 The move to the framework's b6875bd: decided 2026-12-07

The languages move to `8abf746` (change `zlwvkqxu`), which locks the framework at `b6875bd`: the
later rounds of its fix-up 8, with no API change. The static view's tab row and output pane follow
the loaded view's tokens, the static code and the editor agree for any `--pg-line-height`, and the
shipped sheets are minified. The site is built and tested on it with an input override;
`flake.lock` moves once the languages are pushed.

- **Nothing broke:** the site builds, and every check and browser test passes without a change.
- **The hero is measured** (5.10): its static copy and its loaded pane are one height, so
  `tests/stability.spec.ts` no longer skips it.
- **Trusted Types stay off** (5.11): Astro's Solid renderer, not Solid, assigns strings that only
  a `default` policy would pass.

### 5.13 The move to the framework's next API: decided 2026-12-16

The site moves to the framework's `f3d0386`, whose decisions D132 to D142 changed its API
(`docs/migrating.md` of the framework) and whose docs are regrouped by reader, and to the
languages' `0a1c701`, built on it. It is built and tested through two input overrides, the
languages at `0a1c701` and their framework at `f3d0386`, until both are pushed; `flake.lock`
moves after them.

- **The element's small surface** (D139): a page reaches the model through `await element.ready`.
  The linked demo marks through `feature("marks")`, the tooltip demo asks `feature("lsp")` for a
  hover, and the tests read the model's diagnostics and state. `activate()` stays the element's.
  The pages' scripts take the element's type from `@paidia/core/element`, a type-only import.
- **One copy of Paidia per page** (D135): a second copy does not start (`two-copies`), and its
  elements go unused. A page whose bundle loads the elements (the Solid islands' `@paidia/solid`,
  the styling demo's `looks.ts`) passes `elements={false}` and has no script tag; shapes and
  frameworks import `@paidia/core/element/define` in a page script for the playgrounds outside the
  island. The integration runs with `script: false`, so the frameworks demo's Markdown fence
  writes no tag either. Every other page with playgrounds keeps the layout's tag.
  `tests/pages.spec.ts` walks the home page and every demo: no console error, no second copy's
  warning.
- **No inline script for the framework to hash:** the integration adds a hash only for a script
  named in `inlineScripts` (D139), and the site names none. Every island is `client:only`, so
  Astro never writes Solid's hydration script into a page. The policy lost the one hash no page
  used.
- **Trusted Types stay off** (5.11): Astro's Solid renderer (`@astrojs/solid-js-renderer` 0.2.2)
  still writes strings to `innerHTML`, which only a `default` policy would pass, and neither the
  site nor the framework makes one.
- **The npm package's files are under `dist/`:** the browser tests' server is `tests/serve.ts`,
  on the export `@paidia/core/testing`. The lock names the framework's packages as `file:` links
  (5.14).
- **The docs follow the framework's readers' table** (its README): start (the README, "Paidia on
  a site"), a site's author (`playgrounds.md`, `model.md`, `frameworks.md`, `building.md`), a
  language's author, an operator (with `sandbox.md`), a contributor (`architecture.md`), and the
  reference pages. Left out and linked on GitHub: the generated `modules.md` and `sizes.md`, the
  decisions and their index `plan.md`, and `CONTRIBUTING.md`. A demo's decisions each link to
  their file, `docs/decisions/D<n>.md`. The home page's npm steps install the two scoped packages
  the framework depends on, which are not on the registry either.
- **Not demonstrated, still:** engines on a server (the framework's D71, D93), which GitHub Pages
  cannot run.
- **Dependencies:** Astro 7.5, `@astrojs/solid-js` 8.0.1, Solid 2.0.5, Shiki 4.6.1, the fonts
  5.3.1, `treefmt-nix` moved; the unused Atkinson Hyperlegible Next dropped. Held back:
  TypeScript 7 (`@astrojs/check` takes 5 or 6) and Playwright 1.66 (it must equal nixpkgs'
  `playwright-driver`, which follows the languages').

### 5.14 The framework's scoped npm packages: decided 2026-12-17

npm refused the unscoped name `paidia`, so the framework publishes `@paidia/core` and one package
per framework (its D148). The site moves to those names with no other change. It is built and
tested through two input overrides, the languages at `a43dc86`, on the same names, and their
framework at `7cd5eec`, until both are pushed; `flake.lock` moves after them.

- **Five packages in the lock,** each a `file:.paidia-<name>` link (README, Development):
  `@paidia/core`; `@paidia/astro`, the integration; `@paidia/solid`, the islands' components; and
  `@paidia/protocol` and `@paidia/worker`, which the core depends on and which are not on the
  registry either. Nix installs all five from the framework's `packages.npm-<name>`
  (`lib.npmOverrides`). The lock holds one `@paidia/core`, the peer of the other two: one copy of
  the kernel per page (D135).
- **Imports:** `paidia/<x>` is `@paidia/core/<x>`, and the model's types (`paidia/core`) come from
  `@paidia/core` itself. The ignore lists (`.gitignore`, `tsconfig.json`, `biome.json`, the
  formatter's) name `.paidia-*`.
- **The home page's npm steps** install `@paidia/core` and the two it depends on, and name a
  framework's package (`@paidia/solid` for this site) for a site on a framework.
