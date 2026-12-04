// Helpers the specs share. The playgrounds draw their editors when scrolled
// into view, so a test brings an element into view before it waits for it.
import type { Page } from "@playwright/test";
import { playground } from "code-playgrounds/testing";

/** A handle on the playground at `selector`, scrolled into view and ready. */
export async function ready(page: Page, selector: string) {
  await page.locator(selector).first().scrollIntoViewIfNeeded();
  const handle = playground(page, selector);
  await handle.ready();
  return handle;
}
