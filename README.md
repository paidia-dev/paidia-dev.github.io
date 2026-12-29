# paidia-dev.github.io

The website of [Paidia](https://github.com/paidia-dev/paidia), the framework that makes code on
a web page playable, and of its [languages](https://github.com/paidia-dev/languages). GitHub
Pages serves it at https://paidia-dev.github.io/.

## What is on it

| Page | Shows |
|---|---|
| `/` | what Paidia does, in ten demos to press, and how to add it |
| `/start/` | the steps for your kind of site, your languages and your host |
| `/examples/` | an example for each use, live, with its source to copy |
| `/languages/` | every language: what it can do, its size, a page with a playground |
| `/docs/` | the framework's documentation, each document also as Markdown |
| `/schemas/` | the framework's JSON Schemas, for editors |
| `/about/` | the host and what it changes, what the site keeps in your browser |
| `/llms.txt` | an index for AI tools |

Every playground on it is a real one, built with the packages that you would install from npm.

## Development

Needs Nix with flakes. The first build fetches the languages' engines from the public binary
cache `paidia`.

```sh
nix develop      # or direnv allow
dev              # the dev server
e2e              # browser tests in Chromium, Firefox and WebKit
check            # every check: the gate before a commit
nix build        # the site, in ./result
```

`AGENTS.md` has the layout and the rules, and `docs/stack-spec.md` the decisions.

**To move to a new version of Paidia:** first `npm install @paidia/core@<version>
@paidia/astro@<version> @paidia/solid@<version>` writes the lock, then `nix flake update paidia
languages` moves the documentation and the languages. The other way round the dev shell, and npm
with it, may not build: it prepares the languages with the Paidia of the lock, and an older one
refuses what a newer language offers. A check fails while the documentation is
not of the version that runs. After a release of the languages, `node scripts/cdn-hashes.ts`
writes the hashes that the steps for a CDN show, and `scripts/record.ts` says how to record
again what does not run here: Elixir, and one engine of Erlang and one of Rocq.

## Licence

MIT OR Apache-2.0, see `LICENSE-MIT` and `LICENSE-APACHE`. The fonts, Anybody, Wix Madefor Text
and JetBrains Mono, are under the SIL Open Font License 1.1, and the icons, from Lucide, under
the ISC licence.
