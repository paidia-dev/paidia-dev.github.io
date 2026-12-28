// "Your own look": the chosen look goes onto the playground, and the source
// beside it shows that look's style sheet. A tab there chooses the look too.
const place = document.querySelector<HTMLElement>("[data-look]");
const playground = place?.querySelector<HTMLElement>("paidia-playground");
const choices = [...document.querySelectorAll<HTMLInputElement>("[data-looks] input")];
const tabOf = (name: string) =>
  document.querySelector<HTMLElement>(`[role=tab][data-to="${CSS.escape(name)}"]`);

let given: readonly string[] = [];
function show(choice: HTMLInputElement) {
  if (!place || !playground) return;
  const tokens = JSON.parse(choice.dataset["tokens"] ?? "{}") as Record<string, string>;
  place.dataset["pgTheme"] = choice.dataset["preset"] ?? "native";
  // On the element itself, where they win over the site's own tokens.
  for (const name of given) playground.style.removeProperty(name);
  for (const [name, value] of Object.entries(tokens)) playground.style.setProperty(name, value);
  given = Object.keys(tokens);
}

for (const choice of choices) {
  choice.addEventListener("change", () => {
    show(choice);
    tabOf(choice.value)?.click();
  });
  tabOf(choice.value)?.addEventListener("click", () => {
    if (choice.checked) return;
    choice.checked = true;
    show(choice);
  });
}
// The browser keeps a choice when the reader comes back to the page.
const kept = choices.find((choice) => choice.checked);
if (kept && kept !== choices[0]) {
  show(kept);
  tabOf(kept.value)?.click();
}

export {};
