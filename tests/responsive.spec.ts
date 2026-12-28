// Every kind of page at many sizes of the screen: nothing scrolls sideways,
// nothing stands on top of something else, nothing is cut off (overlaps.ts),
// and no heading runs out of its column.
// The widths stand on both sides of each of the design's steps (640, 1000, 1240
// and 1800 px); 640 is also a window of 1280 px at a zoom of 200%.
import { expect, test } from "./fixtures.ts";
import { drawAll } from "./helpers.ts";
import { crowding } from "./overlaps.ts";
import { KINDS } from "./site.ts";

const WIDTHS = [320, 344, 390, 639, 640, 720, 820, 999, 1000, 1239, 1240, 1440, 1799, 1800, 2560];

/** The headings with a word that ends to the right of the column that they stand in. */
const beyond = () =>
  [...document.querySelectorAll(".wrap :is(h1, h2, h3)")].flatMap((heading) => {
    const column = heading.closest(".wrap") as Element;
    const { paddingRight } = getComputedStyle(column);
    const end = column.getBoundingClientRect().right - Number.parseFloat(paddingRight) + 1;
    const shown = [heading, ...heading.querySelectorAll(":not(.sr-only)")];
    const out = shown.some((element) => element.getBoundingClientRect().right > end);
    return out ? [heading.textContent?.trim()] : [];
  });

for (const path of KINDS) {
  test(`${path} fits every width`, async ({ page }) => {
    await page.goto(path);
    await drawAll(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(crowding), `at ${width}px`).toEqual([]);
      expect(await page.evaluate(beyond), `at ${width}px`).toEqual([]);
    }
  });
}
