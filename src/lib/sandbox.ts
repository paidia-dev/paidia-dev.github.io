// The switches of Paidia's sandbox that this site turns on (docs/stack-spec.md, 5.9): a
// program may draw while it runs, as GLSL's shaders do, and Python with Manim draws its
// animations itself. The directory is built with the same (modules/playgrounds.nix), and
// astro.config.ts and the islands, whose bundles have elements of their own, say it too.
export const SANDBOX = { canvas: "on" as const, renderers: ["python-manim"] };
