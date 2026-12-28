// The header's button for light or dark. Until it is pressed the page follows
// the reader's system, also when that changes; then their choice is kept
// (lib/theme.ts).
import { THEME_COLORS, THEME_KEY } from "../theme.ts";

const root = document.documentElement;
const button = document.querySelector<HTMLButtonElement>("[data-theme-button]");
const system = matchMedia("(prefers-color-scheme: dark)");

const isDark = () =>
  root.dataset["theme"] === undefined ? system.matches : root.dataset["theme"] === "dark";

function show() {
  button?.setAttribute("aria-pressed", String(isDark()));
  if (root.dataset["theme"] === undefined) return;
  for (const meta of document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]'))
    meta.content = isDark() ? THEME_COLORS.dark : THEME_COLORS.light;
}

button?.addEventListener("click", () => {
  const theme = isDark() ? "light" : "dark";
  root.dataset["theme"] = theme;
  try {
    localStorage.setItem(THEME_KEY, theme);
  } catch {
    // Storage is off: the choice holds for this page.
  }
  show();
});
system.addEventListener("change", show);
show();
