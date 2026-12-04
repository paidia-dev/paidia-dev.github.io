# Stack specification: this site's own part

This site follows the author's shared stack spec for sites: Nix-built, Astro, Solid islands,
Tailwind, Playwright, a strict Content-Security-Policy. That spec numbers its sections (§1
requirements, §2 the stack, §3 reasons, §4 the security baseline). This file holds this site's
decisions as §5.x, with each reason. Everything the spec says that no section here overrides
holds for this site.

### 5.1 Hosting on GitHub Pages, deployed from Actions: decided 2026-12-04

The author's decision: the site is the organization's page, at the root of
`https://playgroundkit.github.io/`. It overrides the spec's hosting and deploy rows (§1.5, §2)
and §3.10 (no CI).

- **Why:** the address belongs to the organization, and Pages costs nothing to operate.
- **CI deploys** (`.github/workflows/ci.yml`): every flake check runs, then `packages.default`
  is published. Actions are pinned to commit SHAs.

### 5.2 No headers: the policy is a `<meta>`, and the site says so: decided 2026-12-04

Pages cannot send custom headers. It overrides §4.1.

- **The pages' policy** is a `<meta>` written by Astro's `security.csp`, first in the head
  (the `csp` check recomputes every hash and requires that order). A `<meta>` policy cannot
  carry `frame-ancestors`.
- **The framework's frames** keep their policy in a `<meta>` too; the `sandbox` attribute on the
  frame keeps it on an opaque origin: no network, no reach into the page (the framework's
  Playwright escape tests cover Chromium, Firefox and WebKit).
- **Missing without headers:** `frame-ancestors` and `sandbox` as headers, so another site
  could embed the frame documents and run code in them under `playgroundkit.github.io`: still no
  network, able to read only that origin's IndexedDB (saved programs). Pages caches each file
  for 10 minutes.
- **The footer and `/about/` say this** in plain words (`HOSTING_NOTE` in `src/lib/site.ts`).
- **Tests serve the built site with no headers** (`code-playgrounds/testing`, mode `none`), so
  they see what Pages serves.
- **The framework's integration** writes a `_headers` file and verifies the build for a host
  with headers; the site removes `_headers` from its output (`modules/site.nix`). A mode for
  hosts without headers would let the framework do both.

### 5.3 Inputs, engines and the cache: decided 2026-12-04

- `languages` is an input with no `follows`. This flake's `nixpkgs`, `flake-parts` and
  `code-playgrounds` follow the languages', so every engine, the frame and the element are the
  derivations the languages' `cache-push` puts in the public Cachix cache `playgroundkit`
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

`src/lib/docs.ts` reads the README and `docs/*.md` of the `code-playgrounds` input (linked at
`.cache/framework`), renders them with `satteri` (Astro's own Markdown processor), rewrites
links between documents to this site and other repository paths to GitHub, and highlights
code with Shiki's CSS-variables theme mapped to classes.

- **Why classes:** Shiki's inline styles are `style` attributes, which the policy forbids
  (§4.4).
- **Each document is also served as Markdown** (`/docs/<name>.md`, absolute links), and
  `/llms.txt` lists them, after llmstxt.org.
- **Why from the input:** the documents are never copied, so they cannot go stale; a lock update
  moves them.

### 5.7 Design: decided 2026-12-04

The logo's palette (navy `#0b1f4b`, lime `#c6f432`, orange `#ff7a45`, white) is the site's.

- **A lime slab** with a quarter-pipe curve heads each page, as the skateboard's ramp; the
  orange brace marks each demo.
- **JetBrains Mono** for headings and code, **Atkinson Hyperlegible Next** for text, both
  from Fontsource (OFL-1.1), served from the site (`font-src 'self'`).
- **Dark and light** follow the reader (`light-dark()`); text is left-aligned, lines under 80
  characters.
- **The playground** is styled only through its `--pg-*` properties.

### 5.8 Checks beyond the spec: decided 2026-12-04

`modules/checks.nix` adds to the spec's: `links` (every internal reference and every `llms.txt`
entry exists), `pages-paths` (`404.html`, `.nojekyll`, no `_headers`), and an `e2e` check that
runs the browser tests in Chromium, Firefox and WebKit, with the languages really running. The
`csp` check skips `/playgrounds/`, whose frames have their own, looser policy by design.
