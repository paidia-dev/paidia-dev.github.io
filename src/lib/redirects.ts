/**
 * The addresses of the pages this site had before, each with the page that now
 * says the same. GitHub Pages has no redirects of its own, so Astro writes a
 * page for each that leads on.
 */
export const REDIRECTS: Record<string, string> = {
  "/demos/": "/examples/",
  "/shapes/": "/examples/",
  "/any-width/": "/examples/a-program-in-an-article/",
  "/styling/": "/examples/your-own-look/",
  "/frameworks/": "/start/",
  "/bring-your-language/": "/examples/your-own-language/",
  "/editor-knows/": "/docs/editor/",
  "/beyond-text/": "/docs/outputs/",
  "/linked/": "/docs/outputs/",
  "/build-time/": "/examples/results-before-run/",
  "/notebook/": "/examples/a-notebook/",
  "/exercises/": "/examples/an-exercise-that-checks-itself/",
  "/safety/": "/docs/sandbox/",
};
