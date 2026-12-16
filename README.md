# paidia-dev.github.io

The website of [Paidia](https://github.com/paidia-dev): live demonstrations of
[Paidia](https://github.com/paidia-dev/paidia) and
[languages](https://github.com/paidia-dev/languages), the framework's documentation, and
`/llms.txt` for agents. Served by GitHub Pages at https://paidia-dev.github.io/.

## What is on it

| Page | Shows |
|---|---|
| `/shapes/` | one idea as an editor, a notebook cell, a chat, an exercise, a slide, a tooltip |
| `/languages/` | one program in 15 languages behind the same element |
| `/beyond-text/` | proof trees, countermodels, intermediate forms, tables, a typeset page |
| `/linked/` | output panes placed anywhere, linked to the code |
| `/notebook/` | cells sharing a scope, a hidden setup, a folded prelude, change outputs |
| `/build-time/` | outputs computed when the site was built |
| `/exercises/` | hidden tests, Vim keys, saved code, share links |
| `/frameworks/` | HTML, Markdown and Solid |
| `/safety/` | containment and time limits |
| `/docs/` | the framework's documentation, rendered; each page also as Markdown |
| `/llms.txt` | an index for agents |

## Development

Needs Nix with flakes. The first build fetches the languages' engines; they come from the
public Cachix cache `paidia`.

```sh
nix develop      # or direnv allow
dev              # the dev server
e2e              # browser tests in Chromium, Firefox and WebKit
check            # every check: the gate before a commit
nix build        # the site, in ./result
```

`AGENTS.md` has the layout and the rules; `docs/stack-spec.md` the decisions.

The framework is three npm dependencies, `file:` links for the lock only: `.paidia`,
`.paidia-protocol` and `.paidia-worker` (git-ignored); Nix installs the same packages from the
store (`modules/node-modules.nix`). After `flake.lock` moves the framework, write their entries
in `package-lock.json` again (npm keeps a `file:` entry as it was):

```sh
for p in npm:.paidia npm-protocol:.paidia-protocol npm-worker:.paidia-worker; do
  nix build --inputs-from . "paidia#${p%%:*}" --out-link "${p#*:}"
done
npm uninstall paidia @paidia/protocol @paidia/worker      # drops their entries
npm pkg set dependencies.paidia=file:.paidia \
  dependencies.@paidia/protocol=file:.paidia-protocol \
  dependencies.@paidia/worker=file:.paidia-worker
npm install                                               # writes them again
```

## Licence

MIT OR Apache-2.0, see `LICENSE-MIT` and `LICENSE-APACHE`. The fonts, Literata and JetBrains
Mono, are under the SIL Open Font License 1.1.
