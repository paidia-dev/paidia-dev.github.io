// Pictures of the pages of the built site, at several widths, by day and by
// night, into .cache/screenshots/ (git-ignored). It also says what stands on
// top of something else or is cut off (tests/overlaps.ts), and what the console
// says:
//
//   node scripts/screenshot.ts [path ...]
//
// A path is a page of the site (`/languages/`); none means one of each kind.
// WIDTHS="390 1280" and SCHEMES="light dark" choose, OUT names another
// directory, SITE_DIR another site. PICTURES=no only looks for overlaps: name
// many widths then. A long page is cut into pieces of CUT
// pixels (1600). Each is shot once its playgrounds are drawn: a playground
// loads near the viewport, so the script scrolls to each first.
import { mkdirSync } from "node:fs";
import { chromium } from "@playwright/test";
import { startTestServer } from "@paidia/core/testing";
import { drawAll } from "../tests/helpers.ts";
import { crowding } from "../tests/overlaps.ts";

const words = (name: string, standard: string) => (process.env[name] ?? standard).split(" ");
const given = process.argv.slice(2);
const pages =
  given.length > 0
    ? given
    : [
        "/",
        "/start/",
        "/examples/",
        "/examples/an-exercise-that-checks-itself/",
        "/languages/",
        "/languages/python/",
        "/docs/",
        "/docs/exercises/",
        "/about/",
        "/404.html",
      ];
const out = process.env["OUT"] ?? ".cache/screenshots";
const cut = Number(process.env["CUT"] ?? 1600);
const pictures = process.env["PICTURES"] !== "no";

mkdirSync(out, { recursive: true });
const server = await startTestServer({
  dir: process.env["SITE_DIR"] ?? "dist",
  mode: "none",
  base: "/paidia/",
});
const browser = await chromium.launch();
try {
  await Promise.all(
    words("SCHEMES", "light dark").map(async (scheme) => {
      for (const width of words("WIDTHS", "390 1280").map(Number)) {
        const context = await browser.newContext({
          viewport: { width, height: width < 700 ? 812 : 900 },
          colorScheme: scheme === "dark" ? "dark" : "light",
          reducedMotion: "reduce",
        });
        const page = await context.newPage();
        page.on("console", (message) => {
          if (message.type() === "error" || message.type() === "warning")
            console.log(`${new URL(page.url()).pathname} ${width}: ${message.text()}`);
        });
        for (const path of pages) {
          await page.goto(server.url + path, { waitUntil: "load" });
          await drawAll(page);
          if (!pictures) {
            for (const line of await page.evaluate(crowding))
              console.log(`${path} ${width}: ${line}`);
            continue;
          }
          // All of the page in view: an editor measures its lines only there.
          const tall = await page.evaluate(() => document.documentElement.scrollHeight);
          await page.setViewportSize({ width, height: tall });
          await page.waitForTimeout(700);
          const height = await page.evaluate(() => document.documentElement.scrollHeight);
          for (const line of await page.evaluate(crowding))
            console.log(`${path} ${width}: ${line}`);
          const name =
            path === "/" ? "home" : path.replace(/^\/|\/$|\.html$/g, "").replaceAll("/", "-");
          for (let top = 0, part = 1; top < Math.min(height, tall); top += cut, part++)
            await page.screenshot({
              path: `${out}/${name}-${width}-${scheme}-${part}.png`,
              clip: { x: 0, y: top, width, height: Math.min(cut, Math.min(height, tall) - top) },
            });
          await page.setViewportSize({ width, height: width < 700 ? 812 : 900 });
        }
        await context.close();
      }
    }),
  );
} finally {
  await browser.close();
  await server.close();
}
