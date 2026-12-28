// Helpers the specs and scripts/screenshot.ts share. The playgrounds draw
// their editors when scrolled into view, so a test brings an element into view
// before it waits for it.
import type { Page } from "@playwright/test";
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { playground } from "@paidia/core/testing";

/** A handle on the playground at `selector`, scrolled into view and ready. */
export async function ready(page: Page, selector: string) {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  const handle = playground(page, selector);
  await handle.ready();
  return handle;
}

/** Shows what a narrow page folds away, and waits until every playground in view is drawn. */
export async function drawAll(page: Page) {
  await page.evaluate(async () => {
    document.querySelector<HTMLElement>("[data-tiles]")?.setAttribute("data-tiles", "all");
    // One that shows a recorded result stays as it is in the page.
    const live = "paidia-playground:not([data-recorded] > *)";
    // An island brings the elements with its own script, a moment after the page.
    if (document.querySelector(live)) await customElements.whenDefined("paidia-playground");
    for (const element of document.querySelectorAll<PaidiaPlaygroundElement>(live)) {
      if (!element.checkVisibility()) continue;
      element.scrollIntoView({ block: "center" });
      await Promise.race([
        element.ready.catch(() => undefined),
        new Promise((resolve) => setTimeout(resolve, 5000)),
      ]);
    }
    scrollTo(0, 0);
  });
  await page.waitForTimeout(200);
}
