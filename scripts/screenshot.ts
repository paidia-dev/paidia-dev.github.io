// Screenshots of the main pages, desktop and narrow, into .cache/screenshots/
// (git-ignored), from the built site served as Pages serves it:
//
//   node scripts/screenshot.ts [SITE_DIR] [path ...]
//
// A path is a page of the site (`/shapes/`); none means the main pages. Each
// page is shot once its playgrounds' editors are drawn.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startTestServer } from "code-playgrounds/testing";

const [dir = "dist", ...given] = process.argv.slice(2);
const pages =
  given.length > 0
    ? given
    : [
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
        "/docs/",
        "/docs/elements/",
        "/about/",
      ];
const sizes = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "narrow", width: 390, height: 844 },
];

mkdirSync(".cache/screenshots", { recursive: true });
const server = await startTestServer({ dir, mode: "none", base: "/playgrounds/" });
const browser = await chromium.launch();
try {
  for (const size of sizes) {
    const context = await browser.newContext({
      viewport: { width: size.width, height: size.height },
      colorScheme: "light",
    });
    const page = await context.newPage();
    for (const path of pages) {
      const res = await page.goto(server.url + path, { waitUntil: "load" });
      if (!res?.ok()) console.error(`${path}: ${res?.status()}`);
      await page
        .waitForFunction(
          () =>
            [...document.querySelectorAll("code-playground")].every(
              (el) =>
                (el as unknown as { state?: { editor?: string } }).state?.editor !== "loading",
            ),
          undefined,
          { timeout: 15_000 },
        )
        .catch(() => undefined);
      await page.waitForTimeout(800);
      const name = path === "/" ? "home" : path.replaceAll("/", " ").trim().replaceAll(" ", "-");
      await page.screenshot({
        path: `.cache/screenshots/${name}-${size.name}.png`,
        fullPage: true,
      });
    }
    await context.close();
  }
} finally {
  await browser.close();
  await server.close();
}
