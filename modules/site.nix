# The site, as GitHub Pages serves it.
#
#   packages.site      the built site (also packages.default): Astro's output
#                      with the playgrounds directory at /playgrounds/.
#
# The framework's Astro integration copies the playgrounds in and verifies the
# result as a host without headers (`host: "none"', D75): no `_headers' is
# written, and each page that holds a playground must carry its policy as the
# first element of its head (a failure fails the build). `.nojekyll' keeps
# Pages from running Jekyll over files that start with an underscore (Astro's
# /_astro/).
{
  perSystem =
    { config, ... }:
    {
      packages.site = config.npmTask {
        name = "site";
        script = ''
          PLAYGROUNDS_DIR=${config.packages.playgrounds} npm run build
        '';
        installPhase = ''
          cp -r dist $out
          chmod -R u+w $out
          rm -rf $out/.vite
          touch $out/.nojekyll
        '';
        env = { };
      };
      packages.default = config.packages.site;
    };
}
