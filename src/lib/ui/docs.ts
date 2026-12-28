/**
 * A document's page: a button with `data-opens` opens and closes the list that it names with
 * `aria-controls`; in `[data-contents]` the entry of the heading that the reader is at has
 * `aria-current`, and stays in view where the list scrolls by itself.
 */

/** How far down the window a heading may stand and still be where the reader is, in rem. */
const LINE = 8;

for (const button of document.querySelectorAll<HTMLElement>("[data-opens]")) {
  const set = (open: boolean) => button.setAttribute("aria-expanded", String(open));
  button.addEventListener("click", () => set(button.getAttribute("aria-expanded") !== "true"));
  // A press on an entry leads away from the list, which then stands between the reader and the text.
  document
    .getElementById(button.getAttribute("aria-controls") ?? "")
    ?.addEventListener("click", ({ target }) => {
      if (target instanceof Element && target.closest("a[href^='#']")) set(false);
    });
}

/** Scrolls `box` alone, and only as far as needed. */
function show(entry: HTMLElement, box: HTMLElement) {
  const inner = entry.getBoundingClientRect();
  const outer = box.getBoundingClientRect();
  if (inner.top < outer.top) box.scrollTop += inner.top - outer.top - inner.height;
  else if (inner.bottom > outer.bottom) box.scrollTop += inner.bottom - outer.bottom + inner.height;
}

const contents = document.querySelector<HTMLElement>("[data-contents]");
if (contents) {
  const entries = [...contents.querySelectorAll<HTMLAnchorElement>("a")].flatMap((link) => {
    const heading = document.getElementById(decodeURIComponent(link.hash.slice(1)));
    return heading ? [{ link, heading }] : [];
  });
  let current: HTMLAnchorElement | undefined;

  const mark = () => {
    const line = LINE * Number.parseFloat(getComputedStyle(document.documentElement).fontSize);
    const tops = entries.map(({ heading }) => heading.getBoundingClientRect().top);
    let at = Math.max(
      tops.findLastIndex((top) => top <= line),
      0,
    );
    // At the page's end the last headings cannot come up to the line. Of those in sight, the one
    // that the address names is meant, else the last. A page that is all in sight is at its start.
    if (scrollY > 0 && innerHeight + scrollY >= document.documentElement.scrollHeight - 2) {
      const named = entries.findIndex(({ link }) => link.hash === location.hash);
      at = Math.max(
        at,
        (tops[named] ?? Number.POSITIVE_INFINITY) < innerHeight
          ? named
          : tops.findLastIndex((top) => top < innerHeight),
      );
    }
    const next = entries[at]?.link;
    if (!next || next === current) return;
    current?.removeAttribute("aria-current");
    next.setAttribute("aria-current", "location");
    current = next;
    show(next, contents);
  };

  let waiting = false;
  const later = () => {
    if (waiting) return;
    waiting = true;
    requestAnimationFrame(() => {
      waiting = false;
      mark();
    });
  };
  addEventListener("scroll", later, { passive: true });
  addEventListener("resize", later);
  addEventListener("hashchange", later);
  mark();
}

// The list of the documents can be longer than the window: the reader's own entry is in sight.
const documents = document.getElementById("documents");
const own = documents?.querySelector<HTMLElement>("[aria-current]");
if (documents && own) show(own, documents);
