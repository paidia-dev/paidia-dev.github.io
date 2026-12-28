# AGENTS.md

Instructions for coding agents working in this repository. People start with `README.md`.

## What this is

The website of **Paidia**, served by GitHub Pages at https://paidia-dev.github.io/.
It shows two public projects working:

- **Paidia** (github.com/paidia-dev/paidia): a framework for
  in-browser code playgrounds. A language is a package (manifest, grammar, workers) that runs
  in a sandboxed frame.
- **languages** (github.com/paidia-dev/languages): the ready-made language packages.

A visitor finds what Paidia does (`/`), the steps for their own site (`/start/`), an example for
each use (`/examples/`), each language (`/languages/`) and the documentation (`/docs/`, also as
Markdown, listed in `/llms.txt`). The site also carries the organization's logo (`public/logo/`,
made by `docs/logo/make.py`).

It is built as its readers build theirs: Paidia's components are the npm packages `@paidia/*`,
and its Astro integration makes the playgrounds. The engines and the documents come from the
flake inputs `languages` and `paidia`, not from this repository.

- `docs/stack-spec.md`: this site's decisions (5.x), each with its reason. They override the
  shared stack spec where they say so.
- Not shown live: languages that need a server (Lean 4, Rocq with MathComp) or threads (Elixir),
  since GitHub Pages runs no server and sends no headers, and those left out for its limit of
  1 GB (5.16).

## Hard rules

1. **Jujutsu, never a git write.** Commit with `jj commit -m "area: Subject" PATHS…` and a
   body, one theme per commit. Never `jj new -m`. A machine-wide hook signs commits.
2. **Never push, add a remote, run `gh`, publish or deploy** unless the author asks in this
   session. CI deploys from `main`.
3. **This repository is public.** A tracked file or commit message names only public
   repositories meant for anyone to use; never other sites, private projects, people, a local
   path, or a conversation (`.claude/rules/writing.md`).
4. **The policy:** a strict CSP as a `<meta>` first in every page's head, no `style`
   attributes, inline scripts only by hash, never `'unsafe-eval'` or `'wasm-unsafe-eval'` in
   a page's policy. GitHub Pages sends no headers; the footer and `/about/` say what that
   changes. Keep them true.
5. **Containment is the framework's** and is not weakened here: never `allow-same-origin`
   beside `allow-scripts`.
6. **npm resolves, Nix installs.** Never `npm ci` or `npx`. New packages must be at least 14
   days old (`.npmrc`). Temporary exception: until 2027-01-15, any version released before
   2027 may be taken (`before=` in `.npmrc`). On or after 2027-01-15 remove the `before=`
   line, the dev shell's reminder and these notes.
7. **Flake inputs:** `languages` takes no `follows`; this flake's `nixpkgs` and `flake-parts`
   follow the languages', so the engines are the cached ones. `paidia` is the documentation, and
   of the version of `@paidia/core` in the lock (`.claude/rules/flake.md`).
8. **Licence:** MIT OR Apache-2.0 (`LICENSE-MIT`, `LICENSE-APACHE`). A new dependency or
   vendored file must be permissive (MIT, BSD, Apache-2.0, ISC, Zlib, 0BSD and the like; fonts
   also OFL-1.1). Ask first about any other.
9. **Docs stay current:** a change fixes every text it makes wrong in the same commit.

## Layout

| Path | What |
|---|---|
| `flake.nix`, `modules/` | the flake, one concern per module (dendritic): `site.nix` (the package), `playgrounds.nix` (the engines), `node-modules.nix`, `checks.nix`, `e2e.nix`, `ci.nix`, `devshell.nix`, `playwright.nix`, `treefmt.nix`; `_checks/` holds the Python checks |
| `src/pages/` | the pages; `search.json.ts`, `llms.txt.ts` and the documents' Markdown copies |
| `src/examples/<slug>.ts` | an example's program, words and sources; `<slug>.astro` beside it where the live part is more than one playground |
| `src/content/` | programs and texts of the site's own |
| `src/lib/` | the lists that pages, search and `/llms.txt` read: `site.ts` (header, footer), `examples.ts`, `sites.ts` (the steps), `languages.ts`, `docs-list.ts` and `docs.ts`; build plugins and helpers |
| `src/lib/ui/` | the pages' scripts, plain TypeScript modules |
| `src/islands/` | Solid 2 islands (`client:only`) |
| `src/layouts/`, `src/components/`, `src/styles/` | the frame, the parts (`Play.astro` is a playground), tokens and CSS |
| `public/logo/` | the logo files; `docs/logo/make.py` writes them |
| `tests/`, `playwright.config.ts` | Playwright specs against the built site; `site.ts` names a page of each kind, and `overlaps.ts` finds what stands on top of something else |
| `scripts/` | `screenshot.ts`: pictures of pages, desktop and narrow, light and dark, into `.cache/screenshots/`, with what overlaps; `cdn-hashes.ts`: the hashes for the steps with a CDN |
| `docs/stack-spec.md` | this site's decisions |
| `.github/workflows/ci.yml` | checks, then deploy to Pages |

## Commands

Run inside the dev shell (direnv loads it; otherwise `nix develop -c <cmd>`). `menu` lists them.

| Command | Does |
|---|---|
| `dev` | Astro's dev server (the built playgrounds directory is `PLAYGROUNDS_DIR`) |
| `tests [file]` | Vitest unit tests |
| `lint` | Biome lint, then `astro check` |
| `e2e [file]` | Playwright in three browsers against the built site (`E2E_PORT` sets its port, default 8791) |
| `check` | every flake check: the gate before a commit |
| `up` | update `flake.lock` and commit it with jj |
| `nix build` | the site, as Pages serves it |
| `nix fmt` | format everything (a hook formats each edited file) |

## Conventions

- TypeScript is strict and erasable. Solid code is `.tsx` only (`.claude/rules/islands.md`).
- An example is a line of `src/lib/examples.ts` and a file of `src/examples/`; a document is an
  entry of `src/lib/docs-list.ts`. A browser test drives what a page does.
- After a change to a page look at it in pictures (`scripts/screenshot.ts`), at 390 and 1440 px,
  light and dark.
- Every Nix module opens with a header comment.
