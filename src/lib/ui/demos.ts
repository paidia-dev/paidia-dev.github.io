// The demos of the front page that a script of the page drives: the presets, the
// slider that changes a program, the drawn editor that gives way to a real one,
// and the proof.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

const look = document.querySelector<HTMLElement>("[data-look]");
for (const preset of document.querySelectorAll<HTMLInputElement>('input[name="preset"]'))
  preset.addEventListener("change", () => {
    if (look) look.dataset["pgTheme"] = preset.value;
  });

const slider = document.querySelector<HTMLInputElement>("[data-slider]");
const program = document.querySelector<PaidiaPlaygroundElement>("#triangle");
const dots = document.querySelector<HTMLElement>("[data-dots]");
if (slider && program && dots) {
  // The first Run is the reader's: until then the slider only writes the program.
  let ran = false;
  program.addEventListener("playground-items", () => {
    ran = true;
  });
  const show = () => {
    const n = slider.valueAsNumber;
    dots.replaceChildren(
      ...Array.from({ length: n }, (_, column) => {
        const bar = document.createElement("i");
        bar.style.setProperty("--n", String(column + 1));
        return bar;
      }),
    );
    slider.style.setProperty("--share", `${((n - 1) / 11) * 100}%`);
    if (slider.nextElementSibling) slider.nextElementSibling.textContent = String(n);
    return n;
  };
  slider.addEventListener("input", () => {
    program.value = `n = ${show()}\nprint(n * (n + 1) // 2)`;
    if (ran) void program.run("run");
  });
  show();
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

// The proof opens on its first goal. The build wrote it: no engine starts.
const proof = document.querySelector<PaidiaPlaygroundElement>("#proof");
void proof?.ready.then(async (playground) => {
  const steps = await playground.feature("steps");
  await steps.step({ line: 2, character: 11 });
});
