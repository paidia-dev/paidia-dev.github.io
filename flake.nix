# playgroundkit's website, served at https://playgroundkit.github.io/, as a
# flake in the dendritic pattern (flake-parts + import-tree): every .nix file
# under modules/ is discovered automatically and configures one aspect of the
# flake (a path segment starting with `_' is skipped), so this file declares
# the inputs and nothing else.
{
  description = "The website of playgroundkit: code-playgrounds and its languages";

  inputs = {
    # The ready-made languages and their flake module, which fills the
    # framework's engine registry. Taken as they are, with their own
    # locked nixpkgs: the language packages take hours to build, and the
    # organization's binary cache holds exactly the derivations that lock
    # produces.
    languages.url = "github:playgroundkit/languages";

    # The framework: its documentation, which the site renders, and its npm
    # package (`code-playgrounds'). Not made to follow anything, for the
    # same reason.
    code-playgrounds.url = "github:playgroundkit/code-playgrounds";

    # The engines are built with the pkgs of this flake, so its nixpkgs is the
    # languages' own, locked there: the same revision, the same derivations,
    # the same cache. An update of `languages' moves it.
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
