# AGENTS.md

Instructions for coding agents working in this repository. People start with `README.md`.

## What this is

The website of **Paidia**, served by GitHub Pages at https://paidia-dev.github.io/.
It shows two public projects working:

- **Paidia** (github.com/paidia-dev/paidia): a framework for
  in-browser code playgrounds. A language is a package (manifest, grammar, workers) that runs
  in a sandboxed frame.
- **languages** (github.com/paidia-dev/languages): the ready-made language packages.

The site does three things: demonstrates the framework live (`src/pages/`, one page per
demo, listed in `src/lib/site.ts`), hosts the framework's documentation for people
(`/docs/`) and for agents (`/llms.txt`, a Markdown copy of each page), and carries the
organization's logo (`public/logo/`, made by `docs/logo/make.py`).

It is built with the framework: the playgrounds, their engines and the docs come from the
flake inputs `paidia` and `languages`, not from this repository.

- `docs/stack-spec.md`: this site's decisions (5.x), each with its reason. They override the
  shared stack spec where they say so.
- Not demonstrated: engines on a server (the framework's D71, D93): GitHub Pages runs no server.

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
7. **Flake inputs:** `languages` takes no `follows`; this flake's `nixpkgs`, `flake-parts`
   and `paidia` follow the languages', so the engines are the cached ones and the
   framework is one version (`.claude/rules/flake.md`).
8. **Licence:** MIT OR Apache-2.0 (`LICENSE-MIT`, `LICENSE-APACHE`). A new dependency or
   vendored file must be permissive (MIT, BSD, Apache-2.0, ISC, Zlib, 0BSD and the like; fonts
   also OFL-1.1). Ask first about any other.
9. **Docs stay current:** a change fixes every text it makes wrong in the same commit.

## Layout

| Path | What |
|---|---|
| `flake.nix`, `modules/` | the flake, one concern per module (dendritic): `site.nix` (the package), `playgrounds.nix` (the engines), `node-modules.nix`, `checks.nix`, `e2e.nix`, `ci.nix`, `devshell.nix`, `playwright.nix`, `treefmt.nix`; `_checks/` holds the Python checks |
| `src/pages/` | the demos, `docs/`, `languages`, `about`, `404`, `llms.txt.ts` |
| `src/lib/` | `site.ts` (demos, nav, hosting note), `docs.ts` (the framework's docs the site renders, grouped by reader), `languages.ts`, the page scripts; `csp-first.ts`, a build plugin |
| `src/islands/` | Solid 2 islands (`client:only`) |
| `src/layouts/`, `src/components/`, `src/styles/` | the frame, `Pg.astro`, tokens and CSS |
| `public/logo/` | the logo files; `docs/logo/make.py` writes them |
| `tests/`, `playwright.config.ts` | Playwright specs against the built site: the demos, `a11y.spec.ts` (axe in both schemes, structure, keyboard), `responsive.spec.ts` (every page at 12 sizes) |
| `scripts/screenshot.ts` | screenshots of every page, desktop and narrow, light and dark, into `.cache/screenshots/` (`OUT=<dir>` changes it) |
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
- Every demo has an entry in `src/lib/site.ts` and a Playwright test that drives it.
- Every Nix module opens with a header comment.
