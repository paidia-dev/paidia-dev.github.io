# The site, as GitHub Pages serves it.
#
#   packages.site      the built site (also packages.default): Astro's output
#                      with the playgrounds directory at /playgrounds/.
#
# The framework's Astro integration copies the playgrounds in, appends the
# frames' header rules to `_headers' and verifies the result as a host that
# reads `_headers' would serve it (a failure fails the build). Pages reads no
# `_headers', so once the build is verified the file is deleted: a published
# copy would say something no host does. `.nojekyll' keeps Pages from running
# Jekyll over files that start with an underscore (Astro's /_astro/).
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
          rm -f $out/_headers
          rm -rf $out/.vite
          touch $out/.nojekyll
        '';
        env = { };
      };
      packages.default = config.packages.site;
    };
}
