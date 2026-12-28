// Tabs, after the ARIA pattern: inside `data-tabs`, a button with role="tab"
// and `data-to="x"` shows the pane `data-pane="x"`. In the tablist the arrow
// keys move and choose.
const all = (selector: string, root: Element) => [...root.querySelectorAll<HTMLElement>(selector)];

document.addEventListener("click", (event) => {
  const tab =
    event.target instanceof Element
      ? event.target.closest<HTMLElement>("[role=tab][data-to]")
      : null;
  const group = tab?.closest("[data-tabs]");
  if (!tab || !group) return;
  for (const other of all("[role=tab]", group)) {
    other.setAttribute("aria-selected", String(other === tab));
    other.tabIndex = other === tab ? 0 : -1;
  }
  for (const pane of all("[data-pane]", group))
    pane.hidden = pane.dataset["pane"] !== tab.dataset["to"];
});

document.addEventListener("keydown", (event) => {
  const step = { ArrowRight: 1, ArrowDown: 1, ArrowLeft: -1, ArrowUp: -1 }[event.key];
  const target = event.target;
  if (!step || !(target instanceof HTMLElement) || !target.matches("[role=tab][data-to]")) return;
  const tabs = all("[role=tab]", target.closest("[role=tablist]") ?? target);
  const next = tabs[(tabs.indexOf(target) + step + tabs.length) % tabs.length];
  if (!next) return;
  event.preventDefault();
  next.focus();
  next.click();
});
