// Accessibility of every page, in both colour schemes: axe (WCAG 2.2 A and AA
// and its best practices), the document's structure (language, landmarks, one
// h1, no skipped heading level, the current item marked), reflow at 320px, the
// size of targets, and the keyboard path through the header (skip link,
// navigation, the colour scheme switch).
import AxeBuilder from "@axe-core/playwright";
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

for (const scheme of ["light", "dark"] as const) {
  test.describe(`${scheme} scheme`, () => {
    test.use({ colorScheme: scheme });

    for (const path of PAGES) {
      test(`${path} has no axe violation`, async ({ page }) => {
        await page.goto(path);
        await page.waitForLoadState("networkidle");
        const results = await new AxeBuilder({ page })
          .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
          .analyze();
        expect(
          results.violations.map(
            (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
          ),
        ).toEqual([]);
      });
    }
  });
}

// The styling demo's looks are the site's own choices of colour, so each is
// held to the same contrast rules.
test.describe("styling looks", () => {
  for (const look of ["Flat", "Terminal", "Side by side", "Soft", "From nothing"]) {
    test(`${look} has no axe violation`, async ({ page }) => {
      await page.goto("/styling/");
      await page.waitForLoadState("networkidle");
      await page.getByRole("button", { name: look, exact: true }).click();
      // The playground fades colours between looks; measure the settled ones.
      await page.waitForTimeout(500);
      const results = await new AxeBuilder({ page })
        .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
        .analyze();
      expect(
        results.violations.map(
          (v) => `${v.id}: ${v.nodes.map((n) => n.target.join(" ")).join(" | ")}`,
        ),
      ).toEqual([]);
    });
  }
});

test.describe("structure", () => {
  for (const path of PAGES) {
    test(`${path}: language, landmarks, headings, current item`, async ({ page }) => {
      await page.goto(path);
      await expect(page.locator("html")).toHaveAttribute("lang", "en");
      await expect(page.locator("main")).toHaveCount(1);
      await expect(page.locator("body > header")).toHaveCount(1);
      await expect(page.locator("body > footer")).toHaveCount(1);
      await expect(page.locator("nav[aria-label]")).not.toHaveCount(0);
      await expect(page.locator("h1")).toHaveCount(1);
      const levels = await page
        .locator("h1, h2, h3, h4, h5, h6")
        .evaluateAll((hs) => hs.map((h) => Number(h.tagName.slice(1))));
      levels.forEach((level, i) => {
        if (i > 0)
          expect(level, `heading ${i} after ${levels[i - 1]}`).toBeLessThanOrEqual(
            (levels[i - 1] ?? 0) + 1,
          );
      });
      const names = await page
        .locator("a")
        .evaluateAll((as) => as.map((a) => (a.textContent ?? "").trim().toLowerCase()));
      for (const bad of ["here", "read more", "click here", "more"])
        expect(names).not.toContain(bad);
      if (!path.startsWith("/404") && path !== "/") {
        await expect(page.locator('.bar-nav a[aria-current="page"]')).toHaveCount(1);
      }
    });

    test(`${path}: no horizontal scroll at 320px`, async ({ page }) => {
      await page.setViewportSize({ width: 320, height: 640 });
      await page.goto(path);
      await page.waitForLoadState("networkidle");
      const over = await page.evaluate(
        () => document.documentElement.scrollWidth - document.documentElement.clientWidth,
      );
      expect(over).toBeLessThanOrEqual(0);
    });
  }
});

test.describe("keyboard", () => {
  test("the skip link is first, and the header's controls are reachable and named", async ({
    page,
  }) => {
    await page.goto("/about/");
    await page.keyboard.press("Tab");
    const skip = page.getByRole("link", { name: "Skip to the content" });
    await expect(skip).toBeFocused();
    await expect(skip).toBeVisible();
    await page.keyboard.press("Enter");
    await expect(page.locator("main")).toBeVisible();
    for (const name of ["playgroundkit", "Demos", "Languages", "Docs", "About", "GitHub"])
      await expect(page.locator("header").getByRole("link", { name, exact: true })).toBeVisible();
    for (const name of ["Follow the system colours", "Use light colours", "Use dark colours"])
      await expect(page.locator("header").getByRole("button", { name })).toBeVisible();
  });

  test("the switch sets and keeps the scheme, from the keyboard, and shows focus", async ({
    page,
  }) => {
    await page.emulateMedia({ colorScheme: "light" });
    await page.goto("/about/");
    const html = page.locator("html");
    const dark = page.getByRole("button", { name: "Use dark colours" });
    await dark.focus();
    const ring = await dark.evaluate((el) => getComputedStyle(el).outlineStyle);
    expect(ring).toBe("solid");
    await page.keyboard.press("Enter");
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(dark).toHaveAttribute("aria-pressed", "true");
    expect(await page.evaluate(() => getComputedStyle(document.documentElement).colorScheme)).toBe(
      "dark",
    );
    await page.reload();
    await expect(html).toHaveAttribute("data-theme", "dark");
    await expect(page.locator('meta[name="theme-color"]').first()).toHaveAttribute(
      "content",
      "#0b1f4b",
    );
    await page.getByRole("button", { name: "Follow the system colours" }).press("Space");
    await expect(html).not.toHaveAttribute("data-theme", /.+/);
    await expect(page.getByRole("button", { name: "Follow the system colours" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });

  test("with scripts off the page follows the system and shows no dead switch", async ({
    browser,
    baseURL,
  }) => {
    const context = await browser.newContext({
      ...(baseURL ? { baseURL } : {}),
      javaScriptEnabled: false,
      colorScheme: "dark",
    });
    const page = await context.newPage();
    await page.goto("/about/");
    await expect(page.locator("[data-scheme-group]")).toBeHidden();
    await context.close();
  });
});

test.describe("targets", () => {
  test("controls in the header are at least 24px, and 44px on a touch screen", async ({
    browser,
    baseURL,
  }) => {
    for (const [touch, min] of [
      [false, 24],
      [true, 44],
    ] as const) {
      const context = await browser.newContext({
        ...(baseURL ? { baseURL } : {}),
        hasTouch: touch,
        isMobile: touch,
        viewport: { width: 390, height: 800 },
      });
      const page = await context.newPage();
      await page.goto("/about/");
      for (const el of await page.locator("header button").all()) {
        const box = await el.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(min - 0.5);
        expect(box?.width ?? 0).toBeGreaterThanOrEqual(min - 0.5);
      }
      for (const el of await page.locator("header a").all()) {
        const box = await el.boundingBox();
        expect(box?.height ?? 0).toBeGreaterThanOrEqual(min - 0.5);
      }
      await context.close();
    }
  });
});
