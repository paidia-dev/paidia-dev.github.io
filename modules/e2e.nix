# The browser tests (tests/*.spec.ts) in Chromium, Firefox and WebKit from
# nixpkgs (playwright.nix), against `packages.default', the site exactly as
# Pages serves it: tests/ and playwright.config.ts serve it with no headers
# through `@paidia/core/testing'. The tests start real engines (Lua,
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
      # DejaVu, and fontconfig's own rules that map `serif`, `sans-serif`, `monospace` and
      # `system-ui` to an installed family (`makeFontsConf` alone leaves them out, and the
      # sandbox has no /etc/fonts). Without the rules WebKit resolves a generic family to a
      # font with no ascent or descent, and Playwright calls inline text not visible.
      fontsConf = pkgs.writeText "fonts.conf" ''
        <?xml version="1.0"?>
        <!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
        <fontconfig>
          <include>${pkgs.fontconfig.out}/etc/fonts/conf.d</include>
          <dir>${pkgs.dejavu_fonts}</dir>
          <cachedir prefix="xdg">fontconfig</cachedir>
        </fontconfig>
      '';
      playwrightEnv = {
        CI = "1";
        PLAYWRIGHT_BROWSERS_PATH = config.playwrightBrowsers;
        PLAYWRIGHT_SKIP_BROWSER_DOWNLOAD = "1";
        PLAYWRIGHT_SKIP_VALIDATE_HOST_REQUIREMENTS = "true";
        # Without a fontconfig, headless browsers in the sandbox render no
        # text and may close mid-test.
        FONTCONFIG_FILE = "${fontsConf}";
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
          # The demos' list, which the specs walk.
          ../src/lib/site.ts
        ];
        script = ''
          export HOME=$TMPDIR
          run() {
            npm run e2e -- --reporter=line \
              --workers=$(( NIX_BUILD_CORES > 4 ? 4 : NIX_BUILD_CORES )) "$@"
          }
          # What a slow machine or a new framework breaks most often runs first, in every browser;
          # the rest starts only once that has passed.
          { run --grep @first && run --grep-invert @first; } || {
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
