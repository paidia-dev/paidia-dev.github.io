/**
 * The search field above a list (components/Find.astro), with the list's choices where it has some.
 * It hides each `[data-find]` that does not fit, then the `[data-group]`s that are left empty, and
 * shows `[data-none]` when nothing fits. What was typed or chosen is in the address, so that a link
 * leads to the same list.
 *
 * Choices: a radio button named "kind" leaves the rows whose `data-kinds` has its value, and a button
 * `[data-order]` sorts the rows. A search in such a list shows the best fit first, with the letters
 * that were typed marked in the row's `[data-name]`.
 */
import { pieces, score } from "../fuzzy.ts";
import { announce } from "./live.ts";

const field = document.querySelector<HTMLInputElement>("[data-filter]");
const rows = [...document.querySelectorAll<HTMLElement>("[data-find]")];
const groups = document.querySelectorAll<HTMLElement>("[data-group]");
const none = document.querySelector<HTMLElement>("[data-none]");
const count = document.querySelector<HTMLElement>("[data-count]");
const kinds = [...document.querySelectorAll<HTMLInputElement>('input[name="kind"]')];
const orders = [...document.querySelectorAll<HTMLButtonElement>("[data-order]")];

const nameOf = (row: HTMLElement) => row.dataset["find"] ?? "";
/** The rows as the build wrote them are the first order. */
const place = new Map(rows.map((row, n) => [row, n]));
const byPlace = (a: HTMLElement, b: HTMLElement) => (place.get(a) ?? 0) - (place.get(b) ?? 0);
const ORDERS: Record<string, (a: HTMLElement, b: HTMLElement) => number> = {
  name: (a, b) => nameOf(a).localeCompare(nameOf(b), "en"),
  size: (a, b) => Number(a.dataset["size"]) - Number(b.dataset["size"]),
};

/** What was typed and chosen; "" for nothing, for every kind and for the first order. */
interface View {
  query: string;
  kind: string;
  order: string;
}
let view: View = { query: "", kind: "", order: "" };

/** How well each row fits; 0 for one that does not. */
function fitting({ query, kind }: View): ReadonlyMap<HTMLElement, number> {
  const fits = rows.map((row) => {
    if (kind && !row.dataset["kinds"]?.split(" ").includes(kind)) return 0;
    return query ? score(query, nameOf(row), row.dataset["words"]) : 1;
  });
  // Where the best stands first, the poor ones below it say nothing.
  const least = orders.length > 0 && query ? Math.max(...fits) * 0.45 : 0;
  return new Map(rows.map((row, n) => [row, (fits[n] ?? 0) >= least ? (fits[n] ?? 0) : 0]));
}

function mark(row: HTMLElement, query: string) {
  row.querySelector("[data-name]")?.replaceChildren(
    ...pieces(nameOf(row), query).map(({ text, found }) => {
      if (!found) return text;
      const marked = document.createElement("mark");
      marked.textContent = text;
      return marked;
    }),
  );
}

function sort({ query, order }: View, fits: ReadonlyMap<HTMLElement, number>) {
  const chosen = ORDERS[order] ?? byPlace;
  const compare = (a: HTMLElement, b: HTMLElement) =>
    (query ? (fits.get(b) ?? 0) - (fits.get(a) ?? 0) : 0) || chosen(a, b);
  rows[0]?.parentElement?.append(...rows.toSorted(compare));
  for (const row of rows) mark(row, query);
  for (const button of orders)
    button.ariaPressed = String((order || "popular") === button.dataset["order"]);
  for (const head of document.querySelectorAll<HTMLElement>("[data-sorts]"))
    head.ariaSort = !query && head.dataset["sorts"] === order ? "ascending" : null;
}

/** Draws the list and the controls, and says how many rows there are. */
function show(): string {
  const fits = fitting(view);
  const left = rows.filter((row) => fits.get(row)).length;
  for (const row of rows) row.hidden = !fits.get(row);
  for (const group of groups) group.hidden = !group.querySelector("[data-find]:not([hidden])");
  if (none) none.hidden = left > 0;
  for (const input of kinds) input.checked = input.value === view.kind;
  if (orders.length > 0) sort(view, fits);

  if (!count) return left === 1 ? "1 fits" : `${left} fit`;
  const [one, many] = (count.dataset["count"] ?? "").split(" ");
  count.textContent = `${left} ${left === 1 ? one : many}`;
  return count.textContent;
}

let saying: ReturnType<typeof setTimeout> | undefined;
/** Follows the reader, and says what is left once they pause for `wait` milliseconds. */
function change(next: Partial<View>, wait: number, order = "") {
  view = { ...view, ...next };
  const said = order ? `${show()}, ${order}` : show();
  const address = new URL(location.href);
  for (const [name, value] of [
    ["q", view.query],
    ["kind", view.kind],
    ["order", view.order],
  ] as const)
    if (value) address.searchParams.set(name, value);
    else address.searchParams.delete(name);
  history.replaceState(history.state, "", address);
  clearTimeout(saying);
  saying = setTimeout(() => announce(said), wait);
}

field?.addEventListener("input", () => {
  const query = field.value.trim();
  // A language of another kind is found too: the search then looks through all of them.
  const inKind = [...fitting({ ...view, query }).values()].some((fits) => fits > 0);
  change(inKind ? { query } : { query, kind: "" }, 600);
});
for (const input of kinds) input.addEventListener("change", () => change({ kind: input.value }, 0));
for (const button of orders)
  button.addEventListener("click", () => {
    // The best fit stands first in a search, so another order ends it.
    if (field) field.value = "";
    const order = button.dataset["order"] ?? "";
    change({ query: "", order: ORDERS[order] ? order : "" }, 0, button.textContent.trim());
  });

const asked = new URLSearchParams(location.search);
const known = (name: string, values: readonly (string | undefined)[]) =>
  values.find((value) => value === asked.get(name)) ?? "";
view = {
  query: asked.get("q")?.trim() ?? "",
  kind: known(
    "kind",
    kinds.map((input) => input.value),
  ),
  order: known("order", orders.length > 0 ? Object.keys(ORDERS) : []),
};
if (field) field.value = view.query;
// The build wrote the list as it is without a choice; a browser may have kept one in the buttons.
if (view.query || view.kind || view.order) show();
else for (const input of kinds) input.checked = input.value === "";
