import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

test.describe("shapes", () => {
  test("the editor runs TypeScript", async ({ page }) => {
    await page.goto("/shapes/");
    const editor = await ready(page, "#editor code-playground");
    const run = await editor.run("run");
    expect(JSON.stringify(run.items)).toContain("10");
  });

  test("a notebook cell's output is a pane placed by the page", async ({ page }) => {
    await page.goto("/shapes/");
    await ready(page, "#cell-code");
    await page
      .locator("#cell code-playground-output")
      .getByRole("button", { name: /run/i })
      .click();
    await expect(page.locator("#cell code-playground-output")).toContainText("10");
  });

  test("a chat message runs from a button outside the editor", async ({ page }) => {
    await page.goto("/shapes/");
    await ready(page, "#chat-code");
    await page.locator("#chat").getByRole("button", { name: "Run", exact: true }).click();
    await expect(page.locator("#chat code-playground-items")).toContainText("10");
  });

  test("an exercise is judged by hidden tests", async ({ page }) => {
    await page.goto("/shapes/");
    await ready(page, "#exercise-code");
    await page.locator("#exercise").getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator("#exercise")).toContainText(/Failed: below the range/);
    await expect(page.locator("#exercise")).toContainText(/Passed: inside the range/);
  });

  test("a slide deck moves with the arrow keys and runs its code", async ({ page }) => {
    await page.goto("/shapes/");
    const deck = page.locator(".deck");
    await expect(deck.getByRole("heading", { name: "Keep a number in a range" })).toBeVisible();
    await deck.locator(".deck-stage").focus();
    await page.keyboard.press("ArrowRight");
    await expect(deck.locator(".deck-count")).toHaveText("Slide 2 of 3");
    await expect(deck.getByRole("heading", { name: "From below" })).toBeVisible();
    await deck.getByRole("button", { name: /run/i }).filter({ visible: true }).first().click();
    await expect(deck.locator("section:not([hidden])")).toContainText("0");
    await deck.getByRole("button", { name: "Previous slide" }).click();
    await expect(deck.locator(".deck-count")).toHaveText("Slide 1 of 3");
  });

  test("a word shows the type the language server gives", async ({ page }) => {
    await page.goto("/shapes/");
    await page.getByRole("button", { name: "lower bound" }).click();
    await expect(page.locator("#hover-tip")).toContainText("number");
  });
});
