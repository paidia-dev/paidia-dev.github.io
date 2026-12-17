// Astro builds the site into dist/ as static files; nothing of Astro's runs on
// a server. The playgrounds directory (the language packages, the sandbox
// frames and the elements, built by Nix: modules/playgrounds.nix) is copied
// into the build at /paidia/ by the framework's integration, which also
// turns ```<language> playground fences into <paidia-playground> elements and
// computes the outputs of marked playgrounds at build time. The islands are
// Solid, rendered in the browser alone (`client:only`).
import solidJs from "@astrojs/solid-js";
import tailwindcss from "@tailwindcss/vite";
import { createHash } from "node:crypto";
import { defineConfig } from "astro/config";
import playgrounds from "@paidia/astro";
import { policyFirst } from "./src/lib/csp-first.ts";
import { THEME_INIT } from "./src/lib/theme.ts";

const dir = process.env["PLAYGROUNDS_DIR"];
if (!dir)
  throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory (the dev shell sets it)");

export default defineConfig({
  site: "https://paidia-dev.github.io",
  output: "static",
  build: {
    format: "directory",
    // All CSS from files, so that a style-src policy needs no exception for
    // stylesheets Astro would otherwise inline.
    inlineStylesheets: "never",
  },
  // The Content-Security-Policy, as a <meta> element first in every page's
  // head: GitHub Pages sends no header a site sets (docs/stack-spec.md, 5.2).
  // Astro adds script-src and style-src with the hash of each inline script and
  // style it writes. The framework's integration adds the hash of each script
  // named in its `inlineScripts`, and none is: the islands are `client:only`,
  // so no page holds Solid's hydration script, the one inline script Astro
  // would write without hashing it (docs/stack-spec.md, 5.13). `frame-src` is
  // for the sandbox frames, `connect-src` for the language packages' files,
  // `img-src blob:` for images the playgrounds make. The `csp` flake check
  // recomputes the hashes.
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self' blob:",
        "font-src 'self'",
        "connect-src 'self'",
        "frame-src 'self'",
        "base-uri 'none'",
        "form-action 'none'",
      ],
      scriptDirective: {
        resources: ["'self'"],
        // The inline script in every head that sets the colour scheme before
        // the first paint (src/lib/theme.ts).
        hashes: [`sha256-${createHash("sha256").update(THEME_INIT).digest("base64")}`],
      },
      styleDirective: { resources: ["'self'"] },
    },
  },
  // Code is highlighted by the playgrounds' grammars (fences) or by
  // src/lib/highlight.ts (the docs): Shiki's own output uses style
  // attributes, which the policy makes browsers ignore.
  markdown: { syntaxHighlight: false },
  // The dev toolbar floats over the page and into every screenshot.
  devToolbar: { enabled: false },
  integrations: [
    solidJs(),
    policyFirst(),
    // `script: false`: a fence writes no script tag for the elements. The
    // page that holds one (frameworks) loads them in its bundle, and one copy
    // of Paidia per page is all that starts (layouts/Base.astro).
    playgrounds({ dir, base: "/paidia/", host: "none", script: false }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Nothing is inlined as a data: URI: every asset is a file of its own.
      assetsInlineLimit: 0,
    },
    server: { fs: { allow: [".", ".cache"] } },
  },
});
