// The header's colour scheme switch: three buttons (system, light, dark), one
// pressed. The choice is kept in localStorage and set on <html> as
// `data-theme`; "system" removes both, so the page follows the reader's system
// again. The `theme-color` meta elements follow the choice. The group is
// hidden in the markup and shown here, so that with scripts off there is no
// control that does nothing.
import { THEME_COLORS, THEME_KEY } from "./theme.ts";

type Choice = "system" | "light" | "dark";

const root = document.documentElement;
const group = document.querySelector<HTMLElement>("[data-scheme-group]");
const buttons = [...document.querySelectorAll<HTMLButtonElement>("button[data-scheme]")];
const metas = [...document.querySelectorAll<HTMLMetaElement>('meta[name="theme-color"]')];
// The metas as served: one for each scheme, chosen by the system.
const served = metas.map((meta) => meta.content);

const stored = (): Choice => {
  try {
    const value = localStorage.getItem(THEME_KEY);
    return value === "light" || value === "dark" ? value : "system";
  } catch {
    return "system";
  }
};

function apply(choice: Choice) {
  if (choice === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", choice);
  metas.forEach((meta, i) => {
    meta.content = choice === "system" ? (served[i] ?? meta.content) : THEME_COLORS[choice];
  });
  for (const button of buttons)
    button.setAttribute("aria-pressed", String(button.dataset["scheme"] === choice));
}

if (group) {
  group.hidden = false;
  apply(stored());
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const choice = button.dataset["scheme"] as Choice;
      try {
        if (choice === "system") localStorage.removeItem(THEME_KEY);
        else localStorage.setItem(THEME_KEY, choice);
      } catch {
        // Storage is off: the choice holds for this page only.
      }
      apply(choice);
    });
  }
}
