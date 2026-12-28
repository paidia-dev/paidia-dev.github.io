// "The reader's own file": the file that the reader picks takes the place of
// the sample beside the program, which then runs on it.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { announce } from "./live";

const place = document.querySelector<HTMLElement>("[data-own-file]");
const field = place?.querySelector<HTMLInputElement>("input[type=file]");
const name = place?.querySelector("[data-file-name]");
const playground = place?.querySelector<PaidiaPlaygroundElement>("paidia-playground");

field?.addEventListener("change", async () => {
  const file = field.files?.[0];
  if (!file || !name || !playground) return;
  playground.files = [{ name: "data.csv", text: await file.text() }];
  name.textContent = file.name;
  announce(`The program reads ${file.name}`);
  void playground.run("run");
});
