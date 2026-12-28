/** Tells screen readers what just happened, in the page's one live region (layouts/Base.astro). */
export function announce(text: string) {
  const region = document.querySelector<HTMLElement>("[data-live]");
  if (!region) return;
  region.textContent = "";
  // A region that gets the same words twice says them once: empty it first, and fill it in the next task.
  setTimeout(() => {
    region.textContent = text;
  }, 60);
}
