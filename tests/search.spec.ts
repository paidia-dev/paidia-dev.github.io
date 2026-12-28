// The search dialog, by keyboard and by mouse. What it finds first for a word is
// a unit test (src/lib/search-index.test.ts).
import { expect, test } from "./fixtures.ts";

test("the search opens by a key, moves by arrows and leads to the page", async ({ page }) => {
  await page.goto("/about/");
  const dialog = page.getByRole("dialog", { name: "Search" });
  // The island may not have started at the first press.
  await expect(async () => {
    await page.keyboard.press("/");
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass();
  const field = dialog.getByRole("combobox");
  await expect(field).toBeFocused();
  await expect(dialog.getByRole("option")).toHaveCount(6);
  await field.fill("excercise");
  const first = dialog.getByRole("option").first();
  await expect(first).toContainText("An exercise that checks itself");
  await expect(first).toHaveAttribute("aria-selected", "true");
  await page.keyboard.press("ArrowDown");
  await expect(first).toHaveAttribute("aria-selected", "false");
  await page.keyboard.press("ArrowUp");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/examples\/an-exercise-that-checks-itself\/$/);
});

test("Escape closes the search and gives the focus back", async ({ page }) => {
  await page.goto("/about/");
  const button = page.locator("header").getByRole("button", { name: "Search" });
  const dialog = page.getByRole("dialog", { name: "Search" });
  await expect(async () => {
    await button.click();
    await expect(dialog).toBeVisible({ timeout: 500 });
  }).toPass();
  await dialog.getByRole("combobox").fill("kotlin");
  await expect(dialog).toContainText("Nothing found");
  await page.keyboard.press("Escape");
  await expect(dialog).toBeHidden();
  await expect(button).toBeFocused();
});
