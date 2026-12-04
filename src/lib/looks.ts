// The "Styling" demo: one playground in several complete looks. Each look is a
// CSS file (src/looks/), imported as text, shown beside the playground and
// applied from the same text, so what is shown is what applies. A look is
// either a page stylesheet (custom properties and ::part() rules, which reach
// the playground from outside) or, for the last, `unstyled` plus a sheet added
// inside the playground with addStyleSheet(). Constructed stylesheets are not
// blocked by the page's policy.
import "code-playgrounds/element/define";
import { addStyleSheet, configure } from "code-playgrounds/element";
import flat from "../looks/flat.css?raw";
import scratch from "../looks/scratch.css?raw";
import soft from "../looks/soft.css?raw";
import split from "../looks/split.css?raw";
import terminal from "../looks/terminal.css?raw";

configure({ base: "/playgrounds/" });

const NATIVE =
  "/* Nothing. The default look follows the page: its text colour, its font, a\n   transparent ground. */\n";

const looks: Record<string, { title: string; css: string; unstyled?: boolean }> = {
  native: { title: "The default look: no CSS", css: NATIVE },
  flat: { title: "Square and flat: custom properties", css: flat },
  terminal: { title: "A terminal: custom properties", css: terminal },
  split: { title: "Side by side: parts and a container query", css: split },
  soft: { title: "Soft and round: custom properties and a part", css: soft },
  scratch: {
    title: "From nothing: unstyled, and a sheet of its own",
    css: scratch,
    unstyled: true,
  },
};

const playground = document.querySelector<HTMLElement>("#styled");
const buttons = [...document.querySelectorAll<HTMLButtonElement>("#looks button[data-look]")];
const title = document.querySelector<HTMLElement>("#look-title");
const code = document.querySelector<HTMLElement>("#look-code");

let page: CSSStyleSheet | undefined;
let removeInside: (() => void) | undefined;

function show(name: string) {
  const look = looks[name];
  if (!look || !playground || !title || !code) return;
  for (const button of buttons)
    button.setAttribute("aria-pressed", String(button.dataset["look"] === name));
  title.textContent = look.title;
  code.textContent = look.css;

  document.adoptedStyleSheets = document.adoptedStyleSheets.filter((sheet) => sheet !== page);
  page = undefined;
  removeInside?.();
  removeInside = undefined;
  playground.toggleAttribute("unstyled", look.unstyled === true);
  if (look.unstyled) {
    removeInside = addStyleSheet(look.css);
  } else {
    page = new CSSStyleSheet();
    page.replaceSync(look.css);
    document.adoptedStyleSheets = [...document.adoptedStyleSheets, page];
  }
}

for (const button of buttons)
  button.addEventListener("click", () => show(button.dataset["look"] ?? "native"));
show("native");
