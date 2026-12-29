# The directory the site serves at /paidia/: the sandbox frames, the elements
# and the language packages. The `paidia' command among the site's own npm
# packages writes it, so that it is of one version with the components that the
# pages run (the framework's docs/building.md, "With components from npm"). The
# languages come from the `languages' flake, whose binary cache holds each.
#
# The languages' files are stored compressed, as `paidia site --compact' does it,
# since GitHub Pages publishes at most 1 GB and counts the files as they lie
# there (docs/stack-spec.md, 5.16). Here each language is compressed in a
# derivation of its own (the framework's `lib.compactPackage'): that takes
# minutes, and so a change to one language, or to the npm packages, compresses
# no other again.
#
#   packages.playgrounds            the directory
#   packages.recorded-playgrounds   such a directory of the languages in `recorded',
#                                   which scripts/record.ts runs
#   packages.recorded-server        what records Rocq with MathComp, an engine that runs only on a
#                                   server: its directory, its engine and the program of the server
#   checks.framework-version        the documentation is of the version that runs
#
# `recorded' names the languages that do not run here: their pages show the
# result of a run that was made before, with no Run (docs/stack-spec.md, 5.16).
# Elixir needs threads, which only a host that sends headers can give. The pages
# read which languages run from the directory's index (src/lib/languages.ts).
#
# `lambda-template' is no ready-made language: it is the framework's template of
# a language of one's own, which the example "Your own language" runs.
{ inputs, lib, ... }:
let
  # They need a server.
  remote = [
    "lean"
    "rocq-server"
  ];
  recorded = [ "elixir" ];
  live = lib.subtractLists (remote ++ recorded) (lib.attrNames inputs.languages.engines);
in
{
  perSystem =
    {
      config,
      inputs',
      pkgs,
      system,
      ...
    }:
    let
      directory =
        name: flags: languages:
        pkgs.runCommand name
          {
            nativeBuildInputs = [ config.nodejs ];
            inherit languages;
          }
          ''
            paidia=${config.packages.node-modules}/node_modules/.bin/paidia
            node $paidia site $out --base /paidia/ ${flags} $languages
            node $paidia verify $out
          '';
    in
    {
      # The same as `sandbox' in astro.config.ts, whose integration compares the two.
      packages.playgrounds = directory "playgrounds" "--canvas on --renderers python-manim" (
        map (inputs.paidia.lib.compactPackage pkgs) (
          lib.attrVals live inputs'.languages.packages ++ [ inputs'.paidia.packages.lambda-template ]
        )
      );
      packages.recorded-playgrounds = directory "recorded-playgrounds" "" (
        lib.attrVals recorded inputs'.languages.packages
      );
      packages.recorded-server =
        let
          inherit (inputs'.languages.packages) rocq-server;
          framework = inputs.languages.inputs.paidia;
        in
        pkgs.linkFarm "recorded-server" {
          playgrounds = directory "server-playgrounds" "" [ rocq-server ];
          engines = framework.lib.mkRemoteEngines pkgs [ rocq-server ];
          remote = framework.packages.${system}.remote;
        };

      checks.framework-version =
        let
          installed = (lib.importJSON ../package-lock.json).packages."node_modules/@paidia/core".version;
          documented = (lib.importJSON "${inputs.paidia}/package.json").paidia.version;
        in
        pkgs.runCommand "check-framework-version" { inherit installed documented; } ''
          if [ "$installed" != "$documented" ]; then
            echo "The pages run @paidia/core $installed (package-lock.json), and the documentation is that of" >&2
            echo "$documented (the input \`paidia'). Move one of them: npm install @paidia/{core,astro,solid}@$documented," >&2
            echo "or nix flake update paidia." >&2
            exit 1
          fi
          touch $out
        '';
    };
}
