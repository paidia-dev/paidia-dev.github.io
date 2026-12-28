// Starts the playground of the answer from a script, as no reader did, and says what came of it: code of
// somebody else is refused until the reader has run the same text.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

const said = document.querySelector<HTMLElement>("[data-said]");
document.querySelector("[data-start]")?.addEventListener("click", async () => {
  const playground = document.querySelector<PaidiaPlaygroundElement>("#answer paidia-playground");
  if (!playground || !said) return;
  said.textContent = await playground.run("run").then(
    () => "It ran, since you have run the same code before.",
    (error: { code?: string }) =>
      error.code === "foreign-code"
        ? "Refused: the code is not the page's own."
        : "It did not run.",
  );
});
