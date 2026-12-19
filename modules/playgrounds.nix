# The language packages the site's playgrounds run: every ready-made language
# of the `languages' input, through its flake module (which imports the
# framework's and fills its engine registry). A language is on when it is
# named here; its package is the one the organization's binary cache holds,
# because the site's nixpkgs is the languages' own (flake.nix).
#
#   packages.playgrounds   the directory the site serves at /paidia/:
#                          the sandbox frames, the elements, each language
#                          package by content, and the frames' header rules,
#                          which the Astro integration verifies at build time
#                          and the site derivation then drops: GitHub Pages
#                          sends no custom header (docs/stack-spec.md, 5.3).
#   checks.playgrounds     the framework's check of that directory
#
# One more package is not a ready-made language: the framework's own
# `lambda-template` (templates/typescript, a small λ-calculus), which the
# "Bring your language" demo runs beside its source. The site's pages leave it
# out of every list of languages (src/lib/languages.ts).
{ inputs, ... }:
{
  imports = [ inputs.languages.flakeModules.default ];

  perSystem =
    { inputs', ... }:
    {
      paidia = {
        base = "/paidia/";
        # GitHub Pages sends no header (docs/stack-spec.md, 5.2).
        host = "none";
        languages = {
          ocaml.enable = true;
          oxcaml.enable = true;
          koka.enable = true;
          effekt.enable = true;
          haskell.enable = true;
          javascript.enable = true;
          typescript.enable = true;
          python.enable = true;
          lua.enable = true;
          prolog.enable = true;
          scheme.enable = true;
          rocq.enable = true;
          agda.enable = true;
          rust.enable = true;
          gleam.enable = true;
          scala.enable = true;
          sql.enable = true;
          sml.enable = true;
          typst.enable = true;
          logic.enable = true;
          linear-logic.enable = true;
          modal-logic.enable = true;
          lambda.enable = true;
          calculus.enable = true;
          lambda-template.package = inputs'.paidia.packages.lambda-template;
        };
      };
    };
}
