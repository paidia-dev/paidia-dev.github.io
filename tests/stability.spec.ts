// Nothing moves when a playground loads (docs/stack-spec.md 5.10): each one is as
// high while its scripts are on their way as once its editor stands there, so the
// text below it stays where the reader reads it.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { drawAll } from "./helpers.ts";

const PAGES = [
  "/",
  "/examples/an-exercise-that-checks-itself/",
  "/examples/coding-challenges/",
  "/examples/one-example-several-languages/",
  "/examples/the-steps-of-a-run/",
  "/examples/a-chart/",
  "/examples/a-chess-game/",
  "/examples/a-page-to-try-and-share/",
  "/examples/questions-to-a-database/",
  "/examples/what-a-compiler-makes/",
  // A web page, a typeset one, tabs in several rows, a proof that opens on its first goal, and an
  // output with a button of its own.
  "/languages/html/",
  "/languages/typst/",
  "/languages/logic/",
  "/languages/rocq/",
  "/languages/rust/",
  // A score that no build computes, fields above a result, a story that goes on, and a picture that
  // the graphics card draws.
  "/examples/music-with-its-score/",
  "/examples/an-experiment-with-settings/",
  "/languages/ink/",
  "/languages/glsl/",
];

/** Each visible group's and playground's name and height, once the fonts are there. */
async function heights(page: Page): Promise<string[]> {
  // `document.fonts.ready` waits for the page's scripts too, in Firefox and WebKit.
  const loaded = () => page.evaluate(() => [...document.fonts].map((font) => font.status));
  await expect.poll(loaded).toContain("loaded");
  await expect.poll(loaded).not.toContain("loading");
  return page.evaluate(() =>
    [...document.querySelectorAll("main :is(paidia-tabs, paidia-playground)")]
      .filter((element) => element.checkVisibility())
      .map((element) => {
        const name = element.id || element.getAttribute("label");
        return `${name} ${Math.round(element.getBoundingClientRect().height)}`;
      }),
  );
}

for (const path of PAGES) {
  for (const width of [390, 1440]) {
    const title = `${path} keeps its playgrounds' heights as they load, at ${width}px`;
    test(title, { tag: "@first" }, async ({ browser, baseURL }) => {
      const context = await browser.newContext({
        ...(baseURL ? { baseURL } : {}),
        // An editor measures a wrapped line once it comes near the window, and guesses its rows before.
        viewport: { width, height: 2400 },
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

test("a playground keeps its height while it is drawn", { tag: "@first" }, async ({ page }) => {
  await page.addInitScript(() => {
    const heights: number[] = [];
    const { port1, port2 } = new MessageChannel();
    // A message sent before a frame is painted arrives after it.
    const frame = () => {
      port1.postMessage(0);
      requestAnimationFrame(frame);
    };
    port2.onmessage = () => {
      if (document.readyState === "loading") return;
      const height = document.querySelector("paidia-playground")?.getBoundingClientRect().height;
      if (height && Math.abs(height - (heights.at(-1) ?? 0)) >= 1) heights.push(height);
    };
    frame();
    Object.assign(window, { heights });
  });
  await page.setViewportSize({ width: 390, height: 900 });
  for (const path of [
    "/languages/logic/",
    "/languages/typst/",
    // Its fields come after the playground itself.
    "/examples/an-experiment-with-settings/",
  ]) {
    await page.goto(path);
    await drawAll(page);
    await page.waitForTimeout(500);
    const heights = await page.evaluate(() => (window as unknown as { heights: number[] }).heights);
    expect(heights, path).toHaveLength(1);
  }
});
