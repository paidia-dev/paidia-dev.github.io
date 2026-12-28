# Paidia's website, served at https://paidia-dev.github.io/, as a
# flake in the dendritic pattern (flake-parts + import-tree): every .nix file
# under modules/ is discovered automatically and configures one aspect of the
# flake (a path segment starting with `_' is skipped), so this file declares
# the inputs and nothing else.
{
  description = "The website of Paidia: the framework and its languages";

  inputs = {
    # The ready-made languages: their packages, and the documents that say what
    # each can do. Taken as they are, with their own locked nixpkgs: the
    # packages take hours to build, and the organization's binary cache holds
    # exactly the derivations that lock produces.
    languages.url = "github:paidia-dev/languages";

    # The framework's documentation, which the site renders, and its template of
    # a language of one's own. The components that the pages run are the npm
    # packages of package-lock.json, as every other site installs them;
    # `checks.framework-version' holds the two to one version.
    paidia = {
      url = "github:paidia-dev/paidia";
      inputs.nixpkgs.follows = "nixpkgs";
      inputs.flake-parts.follows = "flake-parts";
    };

    # The language packages are built with the languages' own nixpkgs; the rest
    # of this flake shares it, so there is one in the lock.
    nixpkgs.follows = "languages/nixpkgs";
    flake-parts.follows = "languages/flake-parts";

    import-tree.url = "github:denful/import-tree";

    devshell = {
      url = "github:numtide/devshell";
      inputs.nixpkgs.follows = "nixpkgs";
    };

    treefmt-nix = {
      url = "github:numtide/treefmt-nix";
      inputs.nixpkgs.follows = "nixpkgs";
    };
  };

  outputs = inputs: inputs.flake-parts.lib.mkFlake { inherit inputs; } (inputs.import-tree ./modules);
}
