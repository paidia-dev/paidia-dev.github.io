# The browser tests (tests/*.spec.ts) in Chromium, Firefox and WebKit from
# nixpkgs (playwright.nix), against `packages.default', the site exactly as
# Pages serves it: tests/ and playwright.config.ts serve it with no headers
# through `code-playgrounds/testing'. The tests start real engines (Lua,
# OCaml, Python, ...) from the built playgrounds directory inside the site.
#
# The dev shell's `e2e' runs the same against the site it builds first, unless
# SITE_DIR is set.
{ lib, ... }:
{
  perSystem =
    {
      config,
      pkgs,
      ...
    }:
    let
      playwrightEnv = {
        CI = "1";
        PLAYWRIGHT_BROWSERS_PATH = config.playwrightBrowsers;
        PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
        PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
        # Without a fontconfig, headless browsers in the sandbox render no
        # text and may close mid-test.
        FONTCONFIG_FILE = pkgs.makeFontsConf { fontDirectories = [ pkgs.dejavu_fonts ]; };
        # WebKit (WebKitGTK) needs an EGL display even headless, and the
        # sandbox has no GPU driver: Mesa's software renderer, surfaceless.
        __EGL_VENDOR_LIBRARY_FILENAMES = "${pkgs.mesa}/share/glvnd/egl_vendor.d/50_mesa.json";
        LD_LIBRARY_PATH = "${pkgs.mesa}/lib";
        EGL_PLATFORM = "surfaceless";
        LIBGL_ALWAYS_SOFTWARE = "1";
      };
    in
    {
      checks.e2e = config.npmTask {
        name = "e2e";
        sources = lib.fileset.unions [
          config.fileSets.npm
          ../playwright.config.ts
          ../tests
        ];
        script = ''
          export HOME=$TMPDIR
          npm run e2e -- --reporter=line --workers=$(( NIX_BUILD_CORES > 4 ? 4 : NIX_BUILD_CORES )) || {
            for f in test-results/*/error-context.md; do
              [ -e "$f" ] && { echo "== $f"; cat "$f"; }
            done
            exit 1
          }
        '';
        env = playwrightEnv // {
          SITE_DIR = config.packages.default;
        };
      };

      devshells.default.commands = [
        {
          category = "verify";
          name = "e2e";
          help = "Playwright in Chromium, Firefox and WebKit against the built site (a file or --project narrows them)";
          command = ''
            cd "$PRJ_ROOT"
            : "''${SITE_DIR:=$(nix build --no-link --print-out-paths ".#default")}"
            export SITE_DIR
            exec playwright test "$@"
          '';
        }
      ];
    };
}
