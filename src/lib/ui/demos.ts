// The demos of the front page that a script of the page drives: the presets, the
// slider that changes a program and the moon, the chart that turns, the drawn editor that gives way to a real one,
// and the proof.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { litMoon } from "../moon.ts";
import { follow } from "./follow.ts";
import { openProof } from "./proof.ts";
import { turnChart } from "./turn.ts";

const look = document.querySelector<HTMLElement>("[data-look]");
for (const preset of document.querySelectorAll<HTMLInputElement>('input[name="preset"]'))
  preset.addEventListener("change", () => {
    if (look) look.dataset["pgTheme"] = preset.value;
  });

const slider = document.querySelector<HTMLInputElement>("[data-slider]");
const program = document.querySelector<PaidiaPlaygroundElement>("#moon");
const lit = document.querySelector("[data-lit]");
if (slider && program && lit) {
  const show = follow(program);
  slider.addEventListener("input", () => {
    const day = slider.valueAsNumber;
    lit.setAttribute("d", litMoon(day));
    slider.style.setProperty("--share", `${(day / 29) * 100}%`);
    if (slider.nextElementSibling) slider.nextElementSibling.textContent = String(day);
    show(program.value.replace(/day = \d+/, `day = ${day}`));
  });
}

const chart = document.querySelector<PaidiaPlaygroundElement>("#chart");
const picture = document.querySelector<HTMLElement>("[data-picture]");
if (chart && picture) turnChart(chart, picture);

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

openProof("#proof", { line: 5, character: 14 });
