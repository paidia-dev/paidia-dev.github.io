// Nothing moves when a playground loads (docs/stack-spec.md 5.10): every playground's box on
// a page has the same height as the static HTML (no script) as after its element has loaded,
// and so has the page above it, so the text under the reader stays where it is.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";

// Playgrounds an island draws are loaded with it, so only the page's own are measured.
const PLAYGROUNDS = "main paidia-playground:not(astro-island paidia-playground)";

const PAGES = [
  "/",
  "/any-width/",
  "/beyond-text/",
  "/bring-your-language/",
  "/editor-knows/",
  "/linked/",
  "/safety/",
  "/shapes/",
  "/styling/",
];

/**
 * The height of each playground on the page, in document order, once the page's fonts have
 * loaded: Literata swaps in late (`font-display: swap`), and a toolbar set in it can wrap
 * where the fallback font's did not.
 */
async function boxes(page: Page): Promise<number[]> {
  // Polled, not `await document.fonts.ready`: with scripts off, Firefox never settles a
  // promise awaited in the page.
  await expect.poll(() => page.evaluate(() => document.fonts.status)).toBe("loaded");
  return page.evaluate(
    (sel) =>
      [...document.querySelectorAll(sel)].map((el) =>
        Math.round(el.getBoundingClientRect().height),
      ),
    PLAYGROUNDS,
  );
}

/**
 * Pages whose height is compared once the editors are there. The framework this site is built
 * with wraps a long line between the static code and the editor, for about a second, so the box is
 * a line taller meanwhile: a known fault, fixed in a newer framework. Empty this set with it.
 */
const ONCE_EDITORS_ARE_THERE = new Set(["/any-width/"]);

/** Bring each playground into view, where its editor loads, and wait for the editor. */
async function editors(page: Page) {
  for (const playground of await page.locator(PLAYGROUNDS).all()) {
    await playground.scrollIntoViewIfNeeded();
    await expect(playground.locator(".cm-editor")).toBeAttached();
  }
}

/** Scroll the whole page so that every playground loads, wait for each, return to the top. */
async function load(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 400) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
  await page.waitForFunction(
    (sel) => [...document.querySelectorAll(sel)].every((el) => el.matches(":state(mounted)")),
    PLAYGROUNDS,
  );
  await page.waitForTimeout(300);
  await page.evaluate(() => window.scrollTo(0, 0));
}

for (const path of PAGES) {
  const title = `${path} keeps every playground's height when it loads`;
  test(title, { tag: "@first" }, async ({ browser, baseURL }) => {
    test.setTimeout(180_000);
    const base = baseURL === undefined ? {} : { baseURL };
    const still = await browser.newContext({ ...base, javaScriptEnabled: false });
    const before = await (async () => {
      const page = await still.newPage();
      await page.goto(path);
      const heights = await boxes(page);
      await still.close();
      return heights;
    })();
    expect(before.length, `${path} has playgrounds`).toBeGreaterThan(0);

    const page = await browser.newPage(base);
    await page.goto(path);
    await load(page);
    if (ONCE_EDITORS_ARE_THERE.has(path)) await editors(page);
    const after = await boxes(page);
    await page.close();
    expect(after.length).toBe(before.length);
    for (const [i, h] of before.entries())
      expect(
        Math.abs((after[i] ?? 0) - h),
        `playground ${i} of ${path}: ${h} then ${after[i]}`,
      ).toBeLessThanOrEqual(1);
  });
}
