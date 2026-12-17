// Every page at many screen sizes: the page never scrolls sideways, nothing
// sticks out of the screen except inside a box that scrolls on its own (code,
// a table), and at a very wide size the content block keeps its measure and
// stays centred. Widths 1023 and 1025 sit either side of the docs' rail
// (64rem); 640 is a 1280 window at 200% zoom.
import type { Page } from "@playwright/test";
import type { Playground } from "@paidia/core";
import { expect, test } from "./fixtures.ts";

const PAGES = [
  "/",
  "/demos/",
  "/shapes/",
  "/languages/",
  "/beyond-text/",
  "/linked/",
  "/notebook/",
  "/build-time/",
  "/exercises/",
  "/frameworks/",
  "/safety/",
  "/editor-knows/",
  "/bring-your-language/",
  "/any-width/",
  "/styling/",
  "/docs/",
  "/docs/guide/",
  "/docs/elements/",
  "/docs/styling/",
  "/about/",
  "/404.html",
];

const SIZES = [
  { width: 320, height: 640 },
  { width: 375, height: 812 },
  { width: 414, height: 896 },
  { width: 640, height: 800 },
  { width: 768, height: 1024 },
  { width: 1023, height: 800 },
  { width: 1025, height: 800 },
  { width: 1280, height: 800 },
  { width: 1440, height: 900 },
  { width: 1920, height: 1080 },
  { width: 2560, height: 1440 },
  { width: 844, height: 390 },
];

/** Bring every playground into view so that its editor is drawn, then let it settle. */
async function settle(page: Page) {
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  for (let y = 0; y < height; y += 500) {
    await page.evaluate((top) => window.scrollTo(0, top), y);
    await page.waitForTimeout(40);
  }
  await page.evaluate(() => window.scrollTo(0, 0));
  await page
    .waitForFunction(
      () =>
        [...document.querySelectorAll("paidia-playground")].every((el) => {
          // A model that is there has drawn its editor, or its package failed.
          const state = (el as unknown as { playground?: Playground }).playground?.state;
          return state === undefined || state.editor === "ready" || state.package === "failed";
        }),
      undefined,
      { timeout: 10_000 },
    )
    .catch(() => undefined);
  await page.waitForTimeout(200);
}

for (const path of PAGES) {
  test(`${path} fits every width`, async ({ page }) => {
    test.setTimeout(180_000);
    await page.goto(path);
    for (const size of SIZES) {
      await page.setViewportSize(size);
      await settle(page);
      const at = `${path} at ${size.width}x${size.height}`;
      const over = await page.evaluate(() => ({
        scroll: document.documentElement.scrollWidth,
        inner: window.innerWidth,
      }));
      expect(over.scroll, `${at}: the page scrolls sideways`).toBeLessThanOrEqual(over.inner);

      // Anything beyond the screen's edge must sit in a box that scrolls or clips on its own.
      const sticking = await page.evaluate(() => {
        const out: string[] = [];
        const parent = (e: Element) =>
          e.parentElement ??
          (e.getRootNode() instanceof ShadowRoot ? (e.getRootNode() as ShadowRoot).host : null);
        const walk = (root: ParentNode) => {
          for (const e of root.querySelectorAll("*")) {
            if (e.shadowRoot) walk(e.shadowRoot);
            const r = e.getBoundingClientRect();
            if (r.width === 0 || (r.right <= window.innerWidth + 1 && r.left >= -1)) continue;
            let boxed = false;
            for (
              let a = parent(e);
              a && a !== document.body && a !== document.documentElement;
              a = parent(a)
            ) {
              const o = getComputedStyle(a).overflowX;
              if (o !== "visible") {
                boxed = true;
                break;
              }
            }
            if (!boxed && getComputedStyle(e).position !== "fixed")
              out.push(`${e.tagName}.${e.className} ${Math.round(r.left)}..${Math.round(r.right)}`);
          }
        };
        walk(document);
        return out.slice(0, 5);
      });
      expect(sticking, `${at}: sticks out of the screen`).toEqual([]);

      if (size.width >= 1920) {
        const box = await page.locator("main .wrap").first().boundingBox();
        expect(box?.width ?? 0, `${at}: the block keeps its measure`).toBeLessThanOrEqual(1024 + 1);
        const left = box?.x ?? 0;
        const right = size.width - left - (box?.width ?? 0);
        expect(Math.abs(left - right), `${at}: the block is centred`).toBeLessThanOrEqual(1);
      }
    }
  });
}

// With scripts off the static code is the only view: the page does not scroll sideways at
// 320px, and the code that is wider than the screen scrolls in its own box.
test.describe("scripts off", () => {
  test.use({ javaScriptEnabled: false, viewport: { width: 320, height: 640 } });
  for (const path of [
    "/frameworks/",
    "/safety/",
    "/build-time/",
    "/",
    "/any-width/",
    "/editor-knows/",
  ]) {
    test(`${path} fits 320px`, async ({ page }) => {
      await page.goto(path);
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over, `${path} scrolls sideways with scripts off`).toBeLessThanOrEqual(0);
    });
  }
});
