/**
 * The three typefaces for Astro's font support (astro.config.ts), served from
 * this site. Each comes from its Fontsource package, one file per range of
 * characters, so a page loads only the ranges it uses. Astro writes the
 * @font-face rules, allows them in the page's policy, and adds a fallback of
 * the same measures, so nothing moves when a font arrives.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";
import { fontProviders } from "astro/config";

const require = createRequire(import.meta.url);

/** The files of a package's variable weight axis, upright, with the ranges its own style sheet gives. */
function variants(pkg: string, weight: string, subsets: readonly string[]) {
  const css = readFileSync(require.resolve(`@fontsource-variable/${pkg}/index.css`), "utf8");
  const [first, ...rest] = subsets.map((subset) => {
    const file = `${pkg}-${subset}-wght-normal.woff2`;
    const face = css.split("@font-face").find((rule) => rule.includes(file));
    const range = face && /unicode-range:\s*([^;}]+)/.exec(face)?.[1];
    if (!range) throw new Error(`${file} is not in the style sheet of @fontsource-variable/${pkg}`);
    return {
      src: [`@fontsource-variable/${pkg}/files/${file}`] as [string],
      weight,
      style: "normal" as const,
      unicodeRange: range.split(",").map((part) => part.trim()) as [string, ...string[]],
    };
  });
  if (!first) throw new Error(`no file for ${pkg}`);
  return [first, ...rest] as [typeof first, ...(typeof first)[]];
}

const provider = fontProviders.local();

export const FONTS = [
  {
    provider,
    name: "Anybody",
    cssVariable: "--font-anybody" as const,
    fallbacks: ["sans-serif"],
    options: { variants: variants("anybody", "100 900", ["latin", "latin-ext"]) },
  },
  {
    provider,
    name: "Wix Madefor Text",
    cssVariable: "--font-madefor" as const,
    fallbacks: ["system-ui", "sans-serif"],
    options: { variants: variants("wix-madefor-text", "400 800", ["latin", "latin-ext", "extra"]) },
  },
  {
    provider,
    name: "JetBrains Mono",
    cssVariable: "--font-jetbrains" as const,
    fallbacks: ["ui-monospace", "monospace"],
    options: {
      variants: variants("jetbrains-mono", "100 800", ["latin", "latin-ext", "greek", "extra"]),
    },
  },
];
