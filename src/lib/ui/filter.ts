/**
 * The search field above a list (components/Find.astro): it hides each `[data-find]` that does not
 * fit, then the `[data-group]`s that are left empty, and shows `[data-none]` when nothing fits. What
 * was typed is in the address, so that a link leads to the same list.
 */
import { score } from "../fuzzy.ts";
import { announce } from "./live.ts";

const field = document.querySelector<HTMLInputElement>("[data-filter]");
const rows = [...document.querySelectorAll<HTMLElement>("[data-find]")];
const groups = document.querySelectorAll<HTMLElement>("[data-group]");
const none = document.querySelector<HTMLElement>("[data-none]");

let saying: ReturnType<typeof setTimeout> | undefined;
function filter(typed: string) {
  const query = typed.trim();
  for (const row of rows)
    row.hidden =
      query !== "" && score(query, row.dataset["find"] ?? "", row.dataset["words"]) === 0;
  for (const group of groups) group.hidden = !group.querySelector("[data-find]:not([hidden])");
  const count = rows.filter((row) => !row.hidden).length;
  if (none) none.hidden = count > 0;
  const address = new URL(location.href);
  if (query) address.searchParams.set("q", query);
  else address.searchParams.delete("q");
  history.replaceState(history.state, "", address);
  return count;
}

if (field) {
  field.value = new URLSearchParams(location.search).get("q") ?? field.value;
  if (field.value) filter(field.value);
  field.addEventListener("input", () => {
    const count = filter(field.value);
    clearTimeout(saying);
    saying = setTimeout(() => announce(count === 1 ? "1 fits" : `${count} fit`), 600);
  });
}
