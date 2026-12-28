/**
 * Light or dark. The page follows the reader's system until they press the
 * button in the header; from then on the choice is kept in localStorage under
 * KEY. `THEME_INIT` runs inline in the head before the first paint and puts a
 * kept choice on <html> as `data-theme`, which tokens.css turns into
 * `color-scheme`. Its hash is in the page's policy (astro.config.ts); the
 * `csp` check computes it again.
 */
export const THEME_KEY = "paidia-theme";

/** The page's ground in each scheme, for the `theme-color` meta element. */
export const THEME_COLORS = { light: "#ffffff", dark: "#081230" } as const;

export const THEME_INIT = `(()=>{try{const t=localStorage.getItem(${JSON.stringify(THEME_KEY)});if(t==="light"||t==="dark")document.documentElement.dataset.theme=t}catch{}})()`;
