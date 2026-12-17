// Screenshots of the pages, desktop and narrow, in both colour schemes, into
// .cache/screenshots/ (git-ignored), from the built site served as Pages serves it:
//
//   node scripts/screenshot.ts [SITE_DIR] [path ...]
//
// A path is a page of the site (`/shapes/`); none means every page. OUT names
// another directory. Each page is shot once its playgrounds' editors are drawn
// (each is scrolled to first, as a playground loads near the viewport).
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import type { Playground } from "@paidia/core";
import { startTestServer } from "@paidia/core/testing";

const [dir = "dist", ...given] = process.argv.slice(2);
const out = process.env["OUT"] ?? ".cache/screenshots";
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
        "/any-width/",
        "/styling/",
        "/editor-knows/",
        "/bring-your-language/",
        "/docs/",
        "/docs/guide/",
        "/docs/elements/",
        "/docs/styling/",
        "/about/",
        "/404.html",
      ];
const sizes = [
  { name: "desktop", width: 1280, height: 900 },
  { name: "narrow", width: 375, height: 812 },
];
const schemes = ["light", "dark"] as const;

mkdirSync(out, { recursive: true });
const server = await startTestServer({ dir, mode: "none", base: "/paidia/" });
const browser = await chromium.launch();
try {
  for (const size of sizes) {
    for (const scheme of schemes) {
      const context = await browser.newContext({
        viewport: { width: size.width, height: size.height },
        colorScheme: scheme,
      });
      const page = await context.newPage();
      for (const path of pages) {
        const res = await page.goto(server.url + path, { waitUntil: "load" });
        if (!res?.ok() && path !== "/404.html") console.error(`${path}: ${res?.status()}`);
        // A playground loads when it is near the viewport (D110): visit each, then
        // wait for it, so the shot shows the drawn editor and not the static view.
        // An island makes its playgrounds once it has loaded: its fallback is gone then.
        await page
          .waitForFunction(() => document.querySelector(".pending") === null, undefined, {
            timeout: 15_000,
          })
          .catch(() => undefined);
        await page.evaluate(async () => {
          for (const el of document.querySelectorAll("paidia-playground")) {
            el.scrollIntoView({ block: "center" });
            await (el as unknown as { ready: Promise<Playground> }).ready.catch(() => undefined);
          }
          window.scrollTo(0, 0);
        });
        await page
          .waitForFunction(
            () =>
              [...document.querySelectorAll("paidia-playground")].every((el) => {
                // A model that is there has drawn its editor, or its package failed.
                const state = (el as unknown as { playground?: Playground }).playground?.state;
                return (
                  state === undefined || state.editor === "ready" || state.package === "failed"
                );
              }),
            undefined,
            { timeout: 15_000 },
          )
          .catch(() => undefined);
        await page.waitForTimeout(800);
        const name = path === "/" ? "home" : path.replaceAll("/", " ").trim().replaceAll(" ", "-");
        await page.screenshot({
          path: `${out}/${name}-${size.name}-${scheme}.png`,
          fullPage: true,
        });
      }
      await context.close();
    }
  }
} finally {
  await browser.close();
  await server.close();
}
