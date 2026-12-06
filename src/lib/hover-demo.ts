// Tooltips from a language server nobody sees: a hidden <paidia-playground>
// holds the program, and each word of the prose below is a button that asks it
// for the type at that place (the element's `hover(offset)`). The first press
// starts the language server, as any reader's action may.
interface Hover {
  text: string;
}
interface HoverSource extends HTMLElement {
  value: string;
  activate(): Promise<void>;
  hover(offset: number): Promise<Hover | null>;
}

const source = document.querySelector<HoverSource>("#hover-source");
const tip = document.querySelector<HTMLElement>("#hover-tip");
const statusLine = document.querySelector<HTMLElement>("#hover-status");

async function show(button: HTMLButtonElement) {
  if (!source || !tip) return;
  const find = button.dataset["find"] ?? "";
  const delta = Number(button.dataset["delta"] ?? "0");
  const at = source.value.indexOf(find);
  if (statusLine) statusLine.textContent = "Asking the language server";
  await source.activate();
  const answer = at < 0 ? null : await source.hover(at + delta);
  tip.textContent = answer?.text ?? "The language server has nothing to say here.";
  tip.hidden = false;
  if (statusLine) statusLine.textContent = "";
  const box = button.getBoundingClientRect();
  const host = (tip.offsetParent ?? document.body).getBoundingClientRect();
  tip.style.setProperty("left", `${Math.max(0, box.left - host.left)}px`);
  tip.style.setProperty("top", `${box.bottom - host.top + 6}px`);
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-find]")) {
  button.addEventListener("click", () => void show(button));
  button.addEventListener("pointerenter", () => {
    if (tip && !tip.hidden) void show(button);
  });
}
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape" && tip) tip.hidden = true;
});
