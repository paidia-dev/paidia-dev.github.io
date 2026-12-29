---
paths:
  - "flake.nix"
  - "modules/**"
  - ".envrc"
  - ".github/**"
---

# The flake and CI

- **Dendritic:** every `.nix` file in `modules/` is a flake-parts module (import-tree), one
  concern per file, opening with a header comment that says what it builds and why. A path
  segment starting with `_` is skipped (`modules/_checks/` holds the Python checks).
- **The engines come from `languages`:** `modules/playgrounds.nix` hands their packages to the
  `paidia` command of the npm packages, which writes the directory served at `/paidia/`.
  `nixpkgs` and `flake-parts` follow the languages' own, so each engine is the derivation that the
  languages' `cache-push` puts in the Cachix cache `paidia`. Never the reverse
  (`languages.inputs.nixpkgs.follows`), and never a `follows` on `languages` itself.
- **`paidia` is the documentation** and the template of a language. `checks.framework-version`
  holds it to the version of `@paidia/core` in the lock.
- **The site stays below 1 GB**, the limit of GitHub Pages (docs/stack-spec.md, 5.16): the
  languages' files are stored compressed, and the check `pages-paths` weighs the site. `recorded`
  in `modules/playgrounds.nix` names the languages that cannot run here.
- **npm resolves, Nix installs** (`modules/node-modules.nix`). `npm install <pkg>` only
  rewrites `package.json` and `package-lock.json`. Never `npm ci` or `npx`. The age gate is in
  `.npmrc`: `min-release-age=14`, and until 2027-01-15 `before=2027-01-01T00:00:00Z`
  (docs/stack-spec.md, 5.4).
- **`nix flake check` is the gate**, judged by its own exit code, never through a pipe. Run
  it in the background. A new file is invisible to Nix until jj has snapshotted it (`jj st`).
- **CI** (`.github/workflows/ci.yml`) runs every check, then deploys `packages.default` to
  GitHub Pages. Actions are pinned to commit SHAs with the version in a comment. A pull request
  only reads the Cachix cache; a push to `main` also writes what it built.
