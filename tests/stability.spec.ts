// Nothing moves when a playground loads (docs/stack-spec.md 5.10): each one is as
// high while its scripts are on their way as once its editor stands there, so the
// text below it stays where the reader reads it.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { drawAll } from "./helpers.ts";

const PAGES = [
  "/",
  "/examples/an-exercise-that-checks-itself/",
  "/examples/the-steps-of-a-run/",
  "/examples/a-chart/",
  "/examples/a-page-to-try-and-share/",
  "/examples/questions-to-a-database/",
  "/examples/what-a-compiler-makes/",
  // A web page, a typeset one, a drawing, and a proof that opens on its first goal.
  "/languages/html/",
  "/languages/typst/",
  "/languages/logic/",
  "/languages/rocq/",
];

/** Each visible playground's id and height, once the fonts are there. */
async function heights(page: Page): Promise<string[]> {
  // `document.fonts.ready` waits for the page's scripts too, in Firefox and WebKit.
  const loaded = () => page.evaluate(() => [...document.fonts].map((font) => font.status));
  await expect.poll(loaded).toContain("loaded");
  await expect.poll(loaded).not.toContain("loading");
  return page.evaluate(() =>
    [...document.querySelectorAll("main paidia-playground")]
      .filter((element) => element.checkVisibility())
      .map((element) => `${element.id} ${Math.round(element.getBoundingClientRect().height)}`),
  );
}

for (const path of PAGES) {
  for (const width of [390, 1440]) {
    const title = `${path} keeps its playgrounds' heights as they load, at ${width}px`;
    test(title, { tag: "@first" }, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        ...(baseURL ? { baseURL } : {}),
        viewport: { width, height: 900 },
      });
      const early = await context.newPage();
      await early.route("**/*.js", () => undefined);
      await early.goto(path, { waitUntil: "commit" });
      await early.locator("footer").waitFor();
      const before = await heights(early);
      expect(before.length).toBeGreaterThan(0);

      const page = await context.newPage();
      await page.goto(path);
      await drawAll(page);
      // What a phone folds away at first comes after the rest.
      expect((await heights(page)).slice(0, before.length)).toEqual(before);
      await context.close();
    });
  }
}
