// Every kind of page at many sizes of the screen: nothing scrolls sideways,
// nothing stands on top of something else, nothing is cut off (overlaps.ts).
// The widths stand on both sides of each of the design's steps (640, 1000, 1240
// and 1800 px); 640 is also a window of 1280 px at a zoom of 200%.
import { expect, test } from "./fixtures.ts";
import { drawAll } from "./helpers.ts";
import { crowding } from "./overlaps.ts";
import { KINDS } from "./site.ts";

const WIDTHS = [320, 344, 390, 639, 640, 720, 820, 999, 1000, 1239, 1240, 1440, 1800, 2560];

for (const path of KINDS) {
  test(`${path} fits every width`, async ({ page }) => {
    await page.goto(path);
    await drawAll(page);
    for (const width of WIDTHS) {
      await page.setViewportSize({ width, height: 900 });
      await page.waitForTimeout(150);
      expect(await page.evaluate(crowding), `at ${width}px`).toEqual([]);
    }
  });
}
