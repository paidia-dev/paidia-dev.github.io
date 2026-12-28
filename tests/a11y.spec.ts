// Accessibility of each kind of page: axe (WCAG 2.2 A and AA and its best
// practices) in both colour schemes, the document's structure, the size of
// what is pressed, and the keyboard's way through the header. Reflow is in
// responsive.spec.ts.
import AxeBuilder from "@axe-core/playwright";
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { drawAll } from "./helpers.ts";
import { KINDS } from "./site.ts";

/** axe does not count an editable text as focusable: the editor, which scrolls, is one. */
const notTheEditor = ({ id, nodes }: { id: string; nodes: { target: unknown[] }[] }) =>
  id !== "scrollable-region-focusable" ||
  nodes.some(({ target }) => !String(target.flat().at(-1)).startsWith(".cm-scroller"));

async function violations(page: Page) {
  const { violations } = await new AxeBuilder({ page })
    .withTags(["wcag2a", "wcag2aa", "wcag21a", "wcag21aa", "wcag22aa", "best-practice"])
    .analyze();
  return violations
    .filter(notTheEditor)
    .map(
      ({ id, nodes }) =>
        `${id}: ${nodes.map((node) => `${node.target.join(" ")} (${node.failureSummary})`).join(" | ")}`,
    );
}

for (const path of KINDS) {
  test(`${path} has no axe violation, light or dark`, async ({ page }) => {
    await page.emulateMedia({ reducedMotion: "reduce" });
    await page.goto(path);
    await drawAll(page);
    for (const colorScheme of ["light", "dark"] as const) {
      await page.emulateMedia({ colorScheme, reducedMotion: "reduce" });
      expect(await violations(page), colorScheme).toEqual([]);
    }
  });

  test(`${path}: language, landmarks, headings, current item`, async ({ page }) => {
    await page.goto(path);
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    for (const landmark of ["main", "body > header", "body > footer", "h1"])
      await expect(page.locator(landmark), landmark).toHaveCount(1);
    const levels = await page
      .locator(":is(h1, h2, h3, h4, h5, h6):visible")
      .evaluateAll((headings) => headings.map((heading) => Number(heading.tagName.slice(1))));
    const jumps = levels.filter((level, n) => level > (levels[n - 1] ?? 0) + 1);
    expect(jumps, `headings: ${levels.join(" ")}`).toEqual([]);
    const names = await page
      .locator("a")
      .evaluateAll((links) => links.map((link) => link.textContent?.trim().toLowerCase()));
    for (const empty of ["", "here", "click here", "more", "read more"])
      expect(names).not.toContain(empty);
    const section = /^\/(examples|languages|docs)\//.test(path);
    await expect(page.locator(".nav a[aria-current]")).toHaveCount(section ? 1 : 0);
  });
}

test("the skip link comes first and leads to the content", async ({ page, browserName }) => {
  test.skip(browserName === "webkit", "Safari's Tab passes links over unless a setting changes it");
  await page.goto("/about/");
  await page.keyboard.press("Tab");
  const skip = page.getByRole("link", { name: "Skip to the content" });
  await expect(skip).toBeFocused();
  await expect(skip).toBeInViewport();
  await page.keyboard.press("Enter");
  await expect(page.locator("main")).toBeFocused();
});

test("the button for light or dark works by key, and the choice is kept", async ({ page }) => {
  await page.emulateMedia({ colorScheme: "light" });
  await page.goto("/about/");
  const scheme = () => page.evaluate(() => getComputedStyle(document.documentElement).colorScheme);
  const button = page.getByRole("button", { name: "Dark mode" });
  await expect(button).toHaveAttribute("aria-pressed", "false");
  await button.press("Enter");
  await expect(button).toHaveAttribute("aria-pressed", "true");
  expect(await scheme()).toBe("dark");
  await page.reload();
  await expect(button).toHaveAttribute("aria-pressed", "true");
  expect(await scheme()).toBe("dark");
  await button.press("Enter");
  expect(await scheme()).toBe("light");
});

test("a tooltip opens on focus and on a press, and Escape closes it", async ({ page }) => {
  await page.goto("/");
  const fact = page.getByRole("button", { name: "No network" });
  const tip = page.getByRole("tooltip");
  await fact.click();
  await expect(tip).toBeVisible();
  await expect(tip).toContainText("cannot reach the internet");
  await expect(fact).toHaveAttribute("aria-describedby", (await tip.getAttribute("id")) ?? "");
  await page.keyboard.press("Escape");
  await expect(tip).toBeHidden();
});

test("what is pressed on a touch screen is at least 44 px high", async ({ browser, baseURL }) => {
  const context = await browser.newContext({
    ...(baseURL ? { baseURL } : {}),
    hasTouch: true,
    viewport: { width: 390, height: 844 },
  });
  const page = await context.newPage();
  await page.goto("/start/");
  await page.getByRole("button", { name: "Menu" }).click();
  for (const control of await page
    .locator("header :is(a, button):visible, #menu a, label:visible, .button:visible")
    .all()) {
    const box = await control.boundingBox();
    expect(box?.height ?? 0, (await control.textContent()) ?? "").toBeGreaterThanOrEqual(43.5);
  }
  await context.close();
});
