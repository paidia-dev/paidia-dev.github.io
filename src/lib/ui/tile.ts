// The front page's mosaic: a tile shows its demo or its source, and on a
// narrow page a button shows the tiles after the fifth.
for (const button of document.querySelectorAll<HTMLElement>("[data-flip]"))
  button.addEventListener("click", () => {
    const open = button.getAttribute("aria-pressed") !== "true";
    button.setAttribute("aria-pressed", String(open));
    const tile = button.closest("[data-tile]");
    tile?.querySelector(".demo")?.toggleAttribute("inert", open);
    tile?.querySelector(".source")?.toggleAttribute("inert", !open);
  });

const more = document.querySelector<HTMLElement>("[data-more-tiles]");
more?.addEventListener("click", () => {
  const tiles = document.querySelector<HTMLElement>("[data-tiles]");
  if (!tiles) return;
  tiles.dataset["tiles"] = "all";
  more.hidden = true;
  tiles.querySelector<HTMLElement>("[data-tile]:nth-child(6) [data-flip]")?.focus();
});
