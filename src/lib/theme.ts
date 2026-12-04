/**
 * The colour scheme choice: "system" (no stored value), "light" or "dark",
 * kept in localStorage under KEY. `THEME_INIT` runs inline at the start of the body (the
 * policy's <meta> must come before any script), before the first paint, and puts a stored choice on <html> as `data-theme`, which
 * app.css turns into `color-scheme`; with scripts off, or no choice, the page
 * follows the system. Its hash is allowed in the page's policy
 * (astro.config.ts hashes this string); the `csp` check recomputes it.
 */
export const THEME_KEY = "playgroundkit-theme";

/** The page's ground in each scheme, for the `theme-color` meta element. */
export const THEME_COLORS = { light: "#ffffff", dark: "#0b1f4b" } as const;

export const THEME_INIT =
  `(function(){var c;try{c=localStorage.getItem(${JSON.stringify(THEME_KEY)})}catch(e){}` +
  `if(c!=="light"&&c!=="dark")return;` +
  `document.documentElement.setAttribute("data-theme",c);` +
  `var m=document.querySelectorAll('meta[name="theme-color"]');` +
  `for(var i=0;i<m.length;i++)m[i].setAttribute("content",c==="dark"?${JSON.stringify(THEME_COLORS.dark)}:${JSON.stringify(THEME_COLORS.light)})})();`;
