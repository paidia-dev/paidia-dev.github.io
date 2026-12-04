# playgroundkit.github.io

The website of [playgroundkit](https://github.com/playgroundkit): live demonstrations of
[code-playgrounds](https://github.com/playgroundkit/code-playgrounds) and
[languages](https://github.com/playgroundkit/languages), the framework's documentation, and
`/llms.txt` for agents. Served by GitHub Pages at https://playgroundkit.github.io/.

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
public Cachix cache `playgroundkit`.

```sh
nix develop      # or direnv allow
dev              # the dev server
e2e              # browser tests in Chromium, Firefox and WebKit
check            # every check: the gate before a commit
nix build        # the site, in ./result
```

`AGENTS.md` has the layout and the rules; `docs/stack-spec.md` the decisions.

## Licence

GPL-3.0-or-later, see `LICENSE`. The fonts, JetBrains Mono and Atkinson Hyperlegible Next, are
under the SIL Open Font License 1.1.
