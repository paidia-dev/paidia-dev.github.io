/**
 * The engines of a language: the tabs on its playground's frame (components/EngineTabs.astro) and the
 * cards that compare them (components/Engines.astro). The playground takes the chosen build or solver at
 * once and keeps the reader's code; an engine that this site cannot run shows its recording in the
 * playground's place. After a run the card of its engine says how long it took.
 */
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { announce } from "./live.ts";

const program = document.querySelector<PaidiaPlaygroundElement>("#program");
const tabs = document.querySelector<HTMLElement>("[data-engines]");
const engines = [...(tabs?.querySelectorAll("input") ?? [])].map((radio, n) => {
  const card = document.querySelector<HTMLElement>(`[data-card="${n}"]`);
  const line = (kind: string) => card?.querySelector<HTMLElement>(`.${kind} > span`);
  return { radio, card, button: card?.querySelector("button"), line };
});

/** Whether this browser has a feature of WebAssembly; one that is not here comes with those that are. */
const HAS: Record<string, () => boolean> = {
  jspi: () => "Suspending" in WebAssembly,
  gc: () => valid("AGFzbQEAAAABCQJfAX8AYAABfwMCAQEKDQELAEEA+wAA+wIAAAs="),
  "tail-calls": () => valid("AGFzbQEAAAABBQFgAAF/AwMCAAAKCwIEAEEACwQAEgAL"),
};
/** A module that is valid only with the feature, as Paidia asks for it. Nothing is compiled. */
const valid = (base64: string) =>
  WebAssembly.validate(Uint8Array.from(atob(base64), (char) => char.charCodeAt(0)));

for (const { radio, button, line } of engines) {
  const needs = radio.dataset["needs"]?.split(" ") ?? [];
  if (needs.every((need) => HAS[need]?.() ?? true)) continue;
  radio.disabled = true;
  if (button) button.disabled = true;
  if (radio.parentElement) radio.parentElement.title = "Not in this browser";
  const where = line("where");
  if (where) where.textContent = `Not in this browser. ${where.textContent}`;
}

/** Marks the engine that the playground has, on its tab and its card. */
function mark(chosen: HTMLInputElement) {
  chosen.checked = true;
  for (const { radio, card } of engines) card?.toggleAttribute("data-chosen", radio === chosen);
}
// The browser takes the first build that it can run, and so do the tabs. A choice from before a reload
// goes with the page's own state.
const first = engines.find(({ radio }) => !radio.disabled && !radio.dataset["recorded"]);
if (first) mark(first.radio);
// The first engine does not run on this site: without it, Run says the size of the one that does.
const { variant } = first?.radio.dataset ?? {};
if (engines[0]?.radio.dataset["recorded"] && variant) program?.setAttribute("variant", variant);

function choose(radio: HTMLInputElement) {
  if (!program) return;
  mark(radio);
  // The new playground has no result yet: it stays as high as it was, so that nothing below it moves.
  if (program.offsetHeight > 0) program.style.minHeight = `${program.offsetHeight}px`;
  const { variant, argv, recorded } = radio.dataset;
  for (const pane of document.querySelectorAll<HTMLElement>("[data-engine]"))
    pane.hidden = pane.dataset["engine"] !== (recorded ?? "");
  if (variant !== undefined) program.setAttribute("variant", variant);
  if (argv !== undefined) program.setAttribute("argv", argv);
  announce(`${radio.labels?.[0]?.textContent?.trim()}${recorded ? ", recorded" : ""}`);
}

tabs?.addEventListener("change", ({ target }) => {
  if (target instanceof HTMLInputElement) choose(target);
});
for (const { radio, button } of engines)
  button?.addEventListener("click", () => {
    choose(radio);
    // The button is gone now, and the tab says the same.
    radio.focus({ preventScroll: true });
    tabs?.scrollIntoView({ block: "nearest" });
  });

program?.addEventListener("playground-items", ({ detail }) => {
  // The engine that ran. The browser may lack more than what was asked for above.
  const ran = String(program.playground?.snapshot.variant?.index);
  const now =
    engines.find(({ radio }) => radio.dataset["variant"] === ran) ??
    engines.find(({ radio }) => radio.checked);
  if (now && !now.radio.checked) mark(now.radio);
  if (!detail.final || detail.ms === undefined || detail.output !== "run") return;
  const took = now?.line("took");
  if (!took?.parentElement) return;
  const { ms } = detail;
  took.textContent = `Your last run took ${ms < 1000 ? `${Math.round(ms)} ms` : `${(ms / 1000).toFixed(1)} s`}`;
  took.parentElement.hidden = false;
});
