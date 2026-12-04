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
- **The engines come from `languages`:** `modules/playgrounds.nix` imports its flake module
  and enables each language. `nixpkgs`, `flake-parts` and `code-playgrounds` follow the
  languages' own, so each engine, the frame and the element are the derivations the
  languages' `cache-push` puts in the Cachix cache `playgroundkit`, and the page's element is
  the framework the frame was built with. Never the reverse (`languages.inputs.nixpkgs.follows`),
  and never a `follows` on `languages` itself. A language with extra libraries is a new
  derivation, built here.
- **npm resolves, Nix installs** (`modules/node-modules.nix`). `npm install <pkg>` only
  rewrites `package.json` and `package-lock.json`. Never `npm ci` or `npx`. The age gate is in
  `.npmrc`: `min-release-age=14`, and until 2027-01-15 `before=2027-01-01T00:00:00Z`
  (docs/stack-spec.md, 5.4).
- **`nix flake check` is the gate**, judged by its own exit code, never through a pipe. Run
  it in the background. A new file is invisible to Nix until jj has snapshotted it (`jj st`).
- **CI** (`.github/workflows/ci.yml`) runs every check, then deploys `packages.default` to
  GitHub Pages. Actions are pinned to commit SHAs with the version in a comment. The Cachix
  cache is read only (`skipPush: true`), with no token.
