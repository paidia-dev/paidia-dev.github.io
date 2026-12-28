// The copy buttons: `data-copy` with the text to copy, or, when it is empty,
// the code shown in the block around the button. The icon is a check mark for
// a moment, and a screen reader hears the result.
import { announce } from "./live.ts";

const RESET_MS = 1400;

/** The text at an address, as a promise: Safari takes text that comes after the press in no other way. */
function later(address: string): ClipboardItem {
  const text = fetch(address).then(async (answer) => {
    if (!answer.ok) throw new Error(`${address}: ${answer.status}`);
    return new Blob([await answer.text()], { type: "text/plain" });
  });
  return new ClipboardItem({ "text/plain": text });
}

document.addEventListener("click", async (event) => {
  const button =
    event.target instanceof Element
      ? event.target.closest<HTMLButtonElement>("button[data-copy]")
      : null;
  if (!button) return;
  const address = button.dataset["copyFrom"];
  const shown = button.closest("[data-code]")?.querySelector("pre:not([hidden], [hidden] *)");
  let ok = true;
  try {
    if (address) await navigator.clipboard.write([later(address)]);
    else await navigator.clipboard.writeText(button.dataset["copy"] || (shown?.textContent ?? ""));
  } catch {
    ok = false;
  }
  button.dataset["done"] = String(ok);
  announce(ok ? "Copied" : "This page may not copy. Select the text instead.");
  setTimeout(() => delete button.dataset["done"], RESET_MS);
});
