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
- **The framework's integration runs with `host: "none"`** (its D75): it writes no `_headers` and verifies each page that holds a playground instead: its
  policy `<meta>` first in the head, with no `frame-ancestors`, `report-to`, `report-uri` or
  `sandbox`.

### 5.3 Inputs, engines and the cache: decided 2026-12-04, amended 2026-12-28

- `languages` is an input with no `follows`. This flake's `nixpkgs` and `flake-parts` follow the
  languages', so every engine is the derivation that the languages' `cache-push` puts in the
  public Cachix cache `paidia` (their L7). The reverse would change every engine's hash and
  rebuild them for hours.
- **Paidia comes from npm** (5.14). The `paidia` command of those packages writes the directory
  served at `/paidia/` from the languages' packages, so the frames and the elements are of one
  version. The input `paidia` holds the documentation.
- A pull request reads the cache and a push to `main` also writes to it.
- Systems: `x86_64-linux` only. **Why:** the engines are built for it; the site is static.

### 5.4 The npm age gate: decided 2026-12-04

`.npmrc` has `min-release-age=14`. The author's temporary exception: until 2027-01-15, any
version released before 2027 may be taken (`before=2027-01-01T00:00:00Z`). On or after
2027-01-15 remove the `before=` line, the dev shell's reminder and the notes in `AGENTS.md`.
**Why:** the stack's newest majors (Astro 7, Solid 2) were released within the window.

### 5.5 Solid 2.0, `client:only` islands: decided 2026-12-04, amended 2026-12-28

- **Every island is `client:only="solid-js"`,** written from the skills that Solid ships
  (`.claude/rules/islands.md`). **Why:** what an island draws needs the browser, and there is no
  hydration to go wrong.
- **An island is for state** that a plain module would make hard to follow. The search of the
  site is one: a list that changes with each letter, a marked entry, keys. What swaps two parts or
  sets an attribute is a plain TypeScript module in `src/lib/ui/`. **Why:** a playground is a
  custom element already, and an island that only wraps it is weight for nothing.
- **Biome forbids Solid imports outside `.tsx`**, so the rules in `islands.md` load where Solid
  is written.

### 5.6 Docs rendered from the flake input: decided 2026-12-04, amended 2026-12-28

`src/lib/docs.ts` reads the documents of the `paidia` input (linked at `.cache/framework`),
renders them with `satteri` (Astro's own Markdown processor), rewrites links between documents to
this site and other repository paths to GitHub, and colours code with Shiki into classes.

- **Cut to the reader's question.** `src/lib/docs-list.ts` makes each page of one document, of
  some of its chapters, or of chapters of several, in six groups. **Why:** the framework's
  documents are long, and a visitor looks for one thing, such as exercises. A unit test fails for a
  chapter that has no page.
- **Few texts of its own**, in `src/content/`: the start of a page where the framework's chapter
  begins with the details, and what the framework has no document for. `src/lib/docs-mends.ts`
  changes the sentences that cutting makes wrong. **Why by sentence:** a copy of the document would
  go stale, and a sentence that is gone fails the build.
- **Why classes:** Shiki's inline styles are `style` attributes, which the policy forbids
  (§4.4).
- **Each page is also served as Markdown** (`/docs/<slug>.md`, absolute links), and `/llms.txt`
  lists them, after llmstxt.org.
- **The framework's JSON Schemas are served at `/schemas/`**, the addresses that they give
  themselves and that a language's `source.json` names.
- **Why from the input:** the documents are never copied, so they cannot go stale; a lock update
  moves them, and `checks.framework-version` holds them to the version that runs.

### 5.7 Design: decided 2026-12-28, amended 2026-12-30

The author's choice among drawn designs. It replaces the look of 2026-12-04. Flat and friendly by
day; by night the same place with stars and lines that glow. The logo's brace on its skateboard
rides through the front page once.

- **Show, then say.** The front page is a playground and eight demos to use; what needs words has
  few. No text says what a picture or a demo beside it shows.
- **Colour** (`src/styles/tokens.css`), from the logo, each as a pair for day and night: a lime sky
  `#c6f432`, navy ink and ground `#0b1f4b`, orange `#ff7a45`. Lime is a ground with navy on it,
  since lime on white cannot be seen (1.3:1). Orange is decoration and never the only sign of
  something. The focus ring is a darker orange. Contrast is AA in both schemes.
- **Type:** Anybody, wide and black, for headlines; Wix Madefor Text for everything read;
  JetBrains Mono for code. Fontsource's files, served from the site through Astro's fonts, which
  gives each a fallback of the same measures, so that nothing moves when a font arrives.
- **Layout:** a block of at most 80 rem, 105 rem on a very wide screen, and one left edge. The page
  is a container, and sizes follow its width. Steps are at 40, 62.5, 77.5 and 112.5 rem.
- **The demos of the front page** stand in rows of a wide and a narrow tile, the wide one on the left
  and on the right in turn, 7 or 8 of 12 columns. Below 72 rem a wide tile has a row of its own and
  the two narrow ones that follow each other share one; below 52 rem each has a row.
- **The tabs of a group have one size** (`even` in `src/styles/playground.css`), whatever their
  program and its result, so that nothing below moves when a reader opens another tab. What is longer
  scrolls inside.
- **Motion** is one ride of the brace when the front page opens, and otherwise an answer to a
  press; one on the brace starts the ride again, and the dots of the first playground's HTML
  program move while its tab is open. The ride lasts less than five seconds, as WCAG asks of
  what moves by itself. With reduced motion the brace stands in its place.
- **Things move as they would:** nothing jumps from one speed to another without a force that
  one sees, what has knees springs, and what follows from something else follows in the same time.
- **One ride in eight is a rare one** (the author, 2026-12-29): the brace pushes itself off the ramp
  and flies over the headline with two somersaults. Sparks, a comet's tail, dust, the characters of
  a program and a shock through the letters go with it (`src/lib/ui/ride-effects.ts`), from the same
  simulation. It is rare so that it stays a surprise, and never comes twice in a row.
- **Day becomes night** as a layer over the sky that fades, while the sun sets and the moon rises.
  The rest of the page changes at once. A view transition of the whole page was tried: it takes
  pictures of everything that moves meanwhile, and stood still for up to half a second on a fast
  computer.
- **The ride is a simulation** (`src/lib/ui/ride-motion.ts`): wheels on the ground and the ramp,
  gravity, a body that leans and bends its knees. The brace flies out of the ramp with one of five
  usual tricks, by chance and never the same twice in a row, comes back looking to the left, and
  hops around in its place. **Why:** a skateboard whose speed jumps, or that turns with no cause, looks
  wrong at once. A trick is a line of the table `TRICK`. The browser plays the ride as animations of
  `transform` and `opacity`, so the playgrounds that load meanwhile do not make it stutter.
  A contour in the sky's colour is around the brace only while a letter is behind it, since both have one
  colour. Before the sun and on the board it looked like a frame.
- **Light or dark:** a button in the header. Until it is pressed the page follows the system; a
  choice is kept in `localStorage`, and an inline script in the head (`src/lib/theme.ts`, allowed
  by its hash) sets it before the first paint.
- **Accessibility:** `tests/a11y.spec.ts` runs axe (WCAG 2.2 AA) on each kind of page in both
  schemes, and checks the structure, the keyboard's way and the size of what is pressed.
  `tests/responsive.spec.ts` looks at fourteen widths from 320 to 2560 px for anything that stands
  on top of something else, is cut off, or makes the page scroll sideways (`tests/overlaps.ts`).
- **The playgrounds** have a preset of this site's own (`src/styles/playground.css`), written as
  Paidia's presets are, so another preset can take its place in a demo.

### 5.8 Checks beyond the spec: decided 2026-12-04

`modules/checks.nix` adds to the spec's: `links` (every address of this site that a page,
`/llms.txt` or a Markdown copy names exists, with the part it names), `pages-paths` (`404.html`,
`.nojekyll`, no `_headers`, below 1 GB), `results` (no page keeps an error as the result of its
program, which a slow build can leave), `framework-version` (5.14), and an `e2e` check that
runs the browser tests in Chromium, Firefox and WebKit, with the languages really running. The
`csp` check skips `/paidia/`, whose frames have their own, looser policy by design.

### 5.9 Paidia as its documents tell a user: decided 2026-12-28, amended 2026-12-30

- **The Astro integration** (`@paidia/astro`) copies the directory, loads the elements on pages
  that have one, completes the policy, computes results at the build and runs every program once.
  `<Play>` is its component with this site's toolbar. **Why:** the site is an example of what it
  shows, and what does not work here would not work for a reader.
- **Results before Run** (`precompute`, `states`) wherever a program's result is worth seeing at
  once: a page is not empty, and no engine loads before the reader asks for it.
- **On the front page every playground is ready before the reader touches it** (the author,
  2026-12-30; `src/lib/ui/ready.ts`). It runs once it comes near the window (`autorun`), an exercise is checked, its
  language server starts, and the other tabs of its group fetch their languages. **Why:** the page shows what
  a playground does, and one that waits for a press looks broken, above all beside a slider. **What
  it costs:** a visitor who scrolls through all of it loads about 47 MB, one language after the other.
  With the browser's data saver on nothing runs before a press, and Rocq, the largest, loads when its
  tab is opened.
- **Everywhere else no engine starts by itself.** Three examples show `autorun`,
  which is a setting of Paidia: "Something that moves" (HTML, which the browser itself draws),
  "A story with choices" (Ink, a small engine) and "Music with its score". AlphaTex has it on its
  own page too: a tune that is computed at the build takes 60 kB of the page for each second, and
  the engine has 0.8 MB. So has GLSL, with 0.6 MB: the build has no graphics card to draw it with.
- **Two switches of the sandbox are on:** `canvas`, so that a shader moves, and `renderers` for
  `python-manim` alone, which draws its animations with its own code. **Why:** still pictures would
  hide what the two languages are for. **What it opens** is in the framework's "The sandbox":
  only programs of this site and of its reader get a canvas, never a stranger's; no program gets a
  network; and the code that draws is the package's, not the program's. The pages of both languages
  say what a site has to switch on.
- **A page in one HTML file is shown and not served.** What `paidia pack` writes has its scripts
  inside, and a policy as strict as this site's (5.2) forbids them. So "One file, no server" gives the
  page and the command, and no file to download.

### 5.10 Nothing moves when a playground loads: decided 2026-12-06, amended 2026-12-29

A playground has its loaded height from the first paint, in every browser. **Why:** it loads as
the reader scrolls near it (the framework's D110); a box that grew then would move the text under
the reader.

- **Paidia's static sheet keeps the places** of the toolbar, the tabs, the outputs, the pictures
  and the files beside the code. This site says its own heights with Paidia's variables,
  `--pg-tab-height` and `--pg-output-min-height`, which hold before the editor stands there and
  after.
- **One place is the site's own to keep:** it hides the row with the name of an only output, so
  `src/styles/playground.css` takes that row from the static copy too.
- **A language's only output is written out** (`tabs`, `components/Play.astro`), so that the page
  knows that no row of tabs will come.
- **The names of several outputs are in the page before the tabs come:** Paidia writes them and
  keeps their rows, two for a language with eight outputs, or three on a phone. This site shows them
  too, in the look of its tabs (`src/styles/playground.css`).
- **On a narrow page the front page's headline has a line for each word,** so that it breaks the
  same with the font that stands in for its own.
- **What only the loaded playground has gets its place from the page:** a player with its score, a
  graph, the fields of an experiment (`pages/languages/[id].astro`, `src/examples/`).
- **Proved by `tests/stability.spec.ts`,** which holds the scripts back, measures, and compares with
  the loaded page, in three browsers. It also looks at each frame while two pages load.

### 5.11 No Trusted Types: decided 2026-12-07

The framework runs under `require-trusted-types-for 'script'`, the pages with an island do not.
Astro's Solid renderer writes strings to `innerHTML`: it copies an island's slots that way and
clears a `client:only` island with an empty string. Only a policy named `default` would pass them,
and that one would be asked about every string any script assigns. The directive can come once the
renderer uses nodes.

### 5.14 Paidia from npm: decided 2026-12-28

`@paidia/core`, `@paidia/astro` and `@paidia/solid` are locked versions from the registry, as every
other package. **Why:** the site proves the way that its own steps describe. The documentation is
the flake input at the same version; `checks.framework-version` compares the two.

### 5.15 The layers' order as an inline style: decided 2026-12-28

`src/lib/layers.ts` names the order of the cascade's layers in a `<style>` before every sheet,
allowed by its hash. **Why:** the first mention of a layer decides its place, and Astro puts a
component's sheet before the page's own, so an order written in `global.css` came too late.

### 5.16 The engines are stored compressed, and Elixir shows recorded results: decided 2026-12-28, amended 2026-12-29

GitHub Pages publishes at most 1 GB, and counts the files as they lie there. As most sites store them, all
languages together are larger.

- **Every language's files are stored compressed,** as `paidia site --compact` does it (the framework's
  `docs/hosts.md`): the worker unpacks them, so no host needs to know of it. `modules/playgrounds.nix` does it
  with the framework's `lib.compactPackage`, a derivation for each language, so that a change to one compresses
  no other again.
- `pages-paths` fails above 1 GB, before a deployment would.
- **Elixir does not run on this site.** It needs threads, which a browser gives only to a page with two headers
  that GitHub Pages cannot send. Its page shows a program with the results of a real run, in tabs of this
  site's own (`lib/ui/tabs.ts`), and says so. `modules/playgrounds.nix` names it.
- **How a result is made:** `scripts/record.ts` runs the program of `src/content/languages` with the
  real package (`nix build .#recorded-playgrounds`), as `paidia pages` does, and keeps what Paidia's
  static view draws of it, some kilobytes, in `src/content/languages/recorded`. The site's build
  fails when a program or a language's version is another than the one that ran.
- **Before:** Agda, Fortran, F#, Koka and OxCaml were recorded too, as what weighs most and the fewest look for.
- **Not taken:** a second repository for the engines, whose site has the same origin; it would
  part one release into two deployments. It is the way to go if the languages no longer fit.

### 5.17 A language's page shows every output: decided 2026-12-29

A visitor asks of a language what readers will get to see. So its page shows each output with the
result of a real program, and says in a few words what it is.

- **All outputs stand in the playground's tabs,** computed at the build, so a click on a tab costs no
  engine. The programs of `src/content/languages` are chosen so that most outputs have something to
  show. What needs a place in the code (a macro, a hole) comes once the reader's cursor is there.
- **The list beside it is a key to the tabs:** the name on the tab, then what it shows
  (`lib/outputs.ts`). The names are the package's own; the build fails for an output without words and
  for words without an output, so a new version of a language cannot leave the list behind.
- **The tests' output is named and not shown:** it belongs to an exercise, and links to one.
- **Not taken:** a picture or a copy of each output below the playground. It would repeat the tabs, and
  some outputs are thousands of lines.
- **Links** (`lib/links.ts`): to the language's homepage, and to the project that runs it here where that
  is another one. The build fails when the words on the engine no longer name that project.

### 5.18 A language's page shows its engines: decided 2026-12-29

Some languages have more than one engine: two builds of one package, of which a browser takes the first
that it can run; a second package for a server; or several solvers. A visitor wants to know what their
readers get, and what differs. So the page shows which one runs, lets the visitor change it, and compares
them (`lib/engines.ts`).

- **The choice is on the playground's frame,** as tabs along its top edge (`EngineTabs.astro`), so that what
  is chosen and what it changes stand together. To the keyboard and a screen reader they are radio buttons:
  they change one playground, and open no page of their own. A tab sets Paidia's attribute `variant` (or
  `argv`, for a solver) and keeps the reader's code. The note that Paidia would put beside Run is hidden, as
  the tab says the same.
- **A card for each below the playground compares them** (`Engines.astro`): where it runs, how much it loads,
  what it can do and what it lacks beside the others. The chosen one says "Shown above", and the others have a
  button that chooses them. After a run its card says how long it took. On a wide page the cards stand in a
  second row beside the commands, so that the column of lists leaves no hole.
- **A build that the visitor's browser cannot run** is crossed out on its tab, and its card says why.
- **An engine that cannot run here shows a recording** in the playground's place: Erlang's BEAM, which
  needs headers, and Rocq with MathComp, which needs a server. `scripts/record.ts` makes both.
  Where that is the first build, the playground is told of the others alone, so that Run says their size.
- **Only where engines differ.** Python, Ruby, Zig, Fortran and LLVM IR have a second build whose program
  cannot wait for a line. That is a fact beside the program, not an engine.
- **Held by the build:** the number of builds, and what they need and load, come from the packages. Each
  line of a card names the words of the languages' document that say it. So a new version cannot leave a
  card behind.
- **Not taken:** the engines side by side, each with a playground. It would load each of them, and the same
  result would stand there twice.
