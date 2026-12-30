# What `nix flake check' covers beyond the `treefmt' check treefmt-nix adds on
# its own and `playwright-version' (playwright.nix). Each check is also a
# target of its own: `nix build --no-link .#checks.x86_64-linux.<name>'. Each
# reads only its own files (`lib.fileset'), so a change reruns only the checks
# it can affect.
#
#   site        the site builds
#   unit        Vitest: the logic under src/ (src/**/*.test.ts)
#   typecheck   astro check: TypeScript over .ts, .tsx and .astro
#   lint        biome lint, from biome.json (it also forbids Solid imports
#               outside .tsx, see .claude/rules/islands.md)
#   e2e         modules/e2e.nix: Playwright in Chromium, Firefox and WebKit
#               against the built site, served without headers as Pages does
#   no-style-attributes
#               no `style' attribute in the built HTML: a style-src policy
#               without 'unsafe-inline' makes browsers ignore them
#   csp         every page carries its policy first in its head, allowing each
#               inline script and style by a hash recomputed here
#               (modules/_checks/csp.py)
#   links       every address of this site that a page, llms.txt or a Markdown
#               copy names exists, and so does the part it names
#               (modules/_checks/links.py)
#   pages-paths 404.html and .nojekyll at the root, no _headers, and below the
#               1 GB that Pages publishes (modules/_checks/pages_paths.py)
#   results     no result that a page keeps from the build holds an error
#               (modules/_checks/results.py)
#   actionlint  the CI workflow is valid, its shell steps through shellcheck
#   deadnix     no unused nix bindings or arguments
{
  perSystem =
    {
      config,
      lib,
      pkgs,
      ...
    }:
    let
      inherit (config) fileSets;

      # The code under src/, tests included.
      src = lib.fileset.unions [
        fileSets.npm
        ../src
      ];

      # Biome enables a rule domain when package.json depends on its library;
      # without the manifest the sandbox would lint with fewer rules than the
      # dev shell.
      biomeSources = lib.fileset.toSource {
        root = ../.;
        fileset = lib.fileset.unions [
          ../biome.json
          ../package.json
          ../tsconfig.json
          (lib.fileset.intersection
            (lib.fileset.unions [
              ../src
              ../tests
              ../scripts
            ])
            (
              lib.fileset.fileFilter (
                f:
                lib.any f.hasExt [
                  "ts"
                  "tsx"
                  "json"
                  "css"
                  "astro"
                ]
              ) ../.
            )
          )
          ../astro.config.ts
          ../playwright.config.ts
          ../vitest.config.ts
        ];
      };

      noStyleAttributes = pkgs.writeText "check-no-style-attributes.py" ''
        import html.parser, pathlib, sys


        class Finder(html.parser.HTMLParser):
            def __init__(self):
                super().__init__()
                self.found = []

            def handle_starttag(self, tag, attrs):
                if any(name == "style" for name, _ in attrs):
                    self.found.append(f"<{tag} style={dict(attrs)['style']!r}>")

            handle_startendtag = handle_starttag


        site = pathlib.Path(sys.argv[1])
        # The framework's own directory has frames with their own policy.
        files = sorted(
            p for p in [*site.rglob("*.html"), *site.rglob("*.svg")]
            if p.relative_to(site).parts[0] != "paidia"
        )
        bad = []
        for path in files:
            finder = Finder()
            finder.feed(path.read_text())
            finder.close()
            bad += [f"{path.relative_to(site)}: {tag}" for tag in finder.found]

        if bad:
            sys.exit("style attributes, which a style-src policy makes browsers ignore:\n" + "\n".join(bad))
        print(f"no style attribute in the {len(files)} HTML and SVG files")
      '';

      onBuild =
        name: script:
        pkgs.runCommand "check-${name}" { } ''
          ${pkgs.python3}/bin/python3 ${script} ${config.packages.default}
          touch $out
        '';
    in
    {
      checks =
        lib.mapAttrs onBuild {
          no-style-attributes = noStyleAttributes;
          csp = ./_checks/csp.py;
          links = ./_checks/links.py;
          pages-paths = ./_checks/pages_paths.py;
          results = ./_checks/results.py;
        }
        // {
          site = config.packages.default;

          unit = config.npmTask {
            name = "unit";
            script = "npm test";
            sources = src;
            files = [ ../vitest.config.ts ];
            # The lists that the tests read name what the built directory holds.
            env.PLAYGROUNDS_DIR = config.packages.playgrounds;
          };

          typecheck = config.npmTask {
            name = "typecheck";
            script = "npm run typecheck";
            sources = lib.fileset.unions [
              src
              ../astro.config.ts
              ../tests
              ../scripts
              ../playwright.config.ts
              ../vitest.config.ts
            ];
            # The page reads the built playgrounds directory.
            env.PLAYGROUNDS_DIR = config.packages.playgrounds;
          };

          lint = pkgs.runCommand "check-lint" { nativeBuildInputs = [ pkgs.biome ]; } ''
            cd ${biomeSources}
            biome lint --error-on-warnings
            touch $out
          '';

          actionlint =
            pkgs.runCommand "check-actionlint"
              {
                nativeBuildInputs = [
                  pkgs.actionlint
                  pkgs.shellcheck
                ];
              }
              ''
                cd ${../.github/workflows}
                actionlint -shellcheck=shellcheck *.yml
                touch $out
              '';

          deadnix =
            pkgs.runCommand "check-deadnix"
              {
                nativeBuildInputs = [ pkgs.deadnix ];
                src = lib.fileset.toSource {
                  root = ../.;
                  fileset = lib.fileset.fileFilter (f: f.hasExt "nix") ../.;
                };
              }
              ''
                cd $src
                deadnix --fail .
                touch $out
              '';
        };
    };
}
