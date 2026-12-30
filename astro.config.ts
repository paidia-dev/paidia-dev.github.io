// Astro builds the site into dist/ as static files; nothing of Astro's runs on
// a server. The playgrounds directory (the language packages, the sandbox
// frames and the elements, built by Nix: modules/playgrounds.nix) is copied
// into the build at /paidia/ by Paidia's integration. It also turns
// ```<language> playground fences and <Playground> into <paidia-playground>
// elements, adds what they need to the page's policy, loads the elements on
// the pages that have one, computes outputs, and runs every program once. The
// islands are Solid, rendered in the browser alone (`client:only`).
import solidJs from "@astrojs/solid-js";
import paidia from "@paidia/astro";
import tailwindcss from "@tailwindcss/vite";
import { defineConfig } from "astro/config";
import { createHash } from "node:crypto";
import { realpathSync } from "node:fs";
import { dirname } from "node:path";
import { policyFirst } from "./src/lib/csp-first.ts";
import { SANDBOX } from "./src/lib/sandbox.ts";
import { FONTS } from "./src/lib/fonts.ts";
import { LAYERS } from "./src/lib/layers.ts";
import { REDIRECTS } from "./src/lib/redirects.ts";
import { THEME_INIT } from "./src/lib/theme.ts";

const dir = process.env["PLAYGROUNDS_DIR"];
if (!dir)
  throw new Error("PLAYGROUNDS_DIR: the built playgrounds directory (the dev shell sets it)");

const hashOf = (text: string) =>
  `sha256-${createHash("sha256").update(text).digest("base64")}` as const;

export default defineConfig({
  site: "https://paidia-dev.github.io",
  output: "static",
  build: {
    format: "directory",
    // All CSS from files, so that a style-src policy needs no exception for
    // stylesheets Astro would otherwise inline.
    inlineStylesheets: "never",
  },
  // A page is fetched when the pointer rests on a link to it.
  prefetch: { prefetchAll: true, defaultStrategy: "hover" },
  fonts: FONTS,
  redirects: REDIRECTS,
  // The Content-Security-Policy, as a <meta> element first in every page's
  // head: GitHub Pages sends no header a site sets (docs/stack-spec.md, 5.2).
  // Astro adds script-src and style-src with the hash of each inline script and
  // style it writes, and font-src for the fonts. Paidia's integration adds what
  // the playgrounds need: connect-src and frame-src 'self' and img-src blob:.
  // `form-action` is for the search field that leads to the languages. The
  // `csp` flake check recomputes the hashes.
  security: {
    csp: {
      directives: [
        "default-src 'none'",
        "img-src 'self'",
        "font-src 'self'",
        "connect-src 'self'",
        "base-uri 'none'",
        "form-action 'self'",
      ],
      scriptDirective: {
        resources: ["'self'"],
        // The inline script in every head that sets light or dark before the
        // first paint (src/lib/theme.ts).
        hashes: [hashOf(THEME_INIT)],
      },
      // And the inline style that names the layers' order (src/lib/layers.ts).
      styleDirective: { resources: ["'self'"], hashes: [hashOf(LAYERS)] },
    },
  },
  // Code blocks are coloured by src/lib/highlight.ts: Shiki's own output uses
  // style attributes, which the policy makes browsers ignore.
  markdown: { syntaxHighlight: false },
  // The dev toolbar floats over the page and into every screenshot.
  devToolbar: { enabled: false },
  integrations: [
    solidJs(),
    policyFirst(),
    // GitHub Pages sends no headers: `host: "none"` writes none, and holds the
    // pages' own policies to what Paidia needs.
    paidia({
      dir,
      base: "/paidia/",
      host: "none",
      tabGroups: true,
      sandbox: SANDBOX,
    }),
  ],
  vite: {
    plugins: [tailwindcss()],
    build: {
      // Nothing is inlined as a data: URI: every asset is a file of its own.
      assetsInlineLimit: 0,
    },
    // The dev shell links each package from the Nix store, and the dev server judges a file by its
    // real path.
    server: { fs: { allow: [".", ".cache", dirname(realpathSync("node_modules/astro"))] } },
  },
});
