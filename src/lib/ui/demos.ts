// The demos of the front page that a script of the page drives: the presets, the
// slider that changes a program and the moon, the drawn editor that gives way to a real one,
// and the proof.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { litMoon } from "../moon.ts";
import { openProof } from "./proof.ts";

const look = document.querySelector<HTMLElement>("[data-look]");
for (const preset of document.querySelectorAll<HTMLInputElement>('input[name="preset"]'))
  preset.addEventListener("change", () => {
    if (look) look.dataset["pgTheme"] = preset.value;
  });

const slider = document.querySelector<HTMLInputElement>("[data-slider]");
const program = document.querySelector<PaidiaPlaygroundElement>("#moon");
const lit = document.querySelector("[data-lit]");
if (slider && program && lit) {
  // The first Run is the reader's: until then the slider only writes the program.
  let ran = false;
  program.addEventListener("playground-items", () => {
    ran = true;
  });
  slider.addEventListener("input", () => {
    const night = slider.valueAsNumber;
    lit.setAttribute("d", litMoon(night));
    slider.style.setProperty("--share", `${(night / 29) * 100}%`);
    if (slider.nextElementSibling) slider.nextElementSibling.textContent = String(night);
    program.value = program.value.replace(/night = \d+/, `night = ${night}`);
    if (ran) void program.run("run");
  });
}

const drawn = document.querySelector<HTMLElement>("[data-drawn]");
const real = document.querySelector<HTMLElement>("[data-real]");
const kinds = drawn?.closest("[data-help]")?.querySelectorAll<HTMLElement>("[role=tab]");
if (drawn && real && kinds) {
  const swap = (live: boolean) => {
    drawn.hidden = live;
    real.hidden = !live;
  };
  drawn.querySelector("[data-start]")?.addEventListener("click", async () => {
    swap(true);
    for (const kind of kinds) kind.setAttribute("aria-selected", "false");
    const editor = real.querySelector<PaidiaPlaygroundElement>("paidia-playground");
    await editor?.ready;
    // The pressed button is gone: the focus goes to the one that stands in its place.
    editor?.shadowRoot?.querySelector<HTMLElement>("[part~=run]")?.focus();
    void editor?.run("run");
  });
  for (const kind of kinds) kind.addEventListener("click", () => swap(false));
}

openProof("#proof", { line: 3, character: 6 });
