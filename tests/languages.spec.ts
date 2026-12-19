import { expect, test } from "./fixtures.ts";

// The languages page runs one program in many languages. Each test picks a
// language, runs it, and waits for its answer: the engine really downloads
// and runs, in the browser, with no headers (as on GitHub Pages).
const LANGUAGES: readonly [label: string, answer: RegExp][] = [
  ["JavaScript", /165/],
  ["TypeScript", /165/],
  ["Python", /165/],
  ["Lua", /165/],
  ["OCaml", /165/],
  ["Haskell", /165/],
  ["Scheme", /165/],
  ["Standard ML", /165/],
  ["Scala", /165/],
  ["Gleam", /165/],
  ["Koka", /165/],
  ["Effekt", /165/],
  ["Prolog", /165/],
  ["SQL", /165/],
  ["Rocq", /165/],
];

test.describe("languages", () => {
  test.describe.configure({ timeout: 240_000 });
  for (const [label, answer] of LANGUAGES) {
    test(`${label} runs the program`, async ({ page, browserName }) => {
      test.skip(
        label === "Scala" && browserName === "webkit",
        "WebKit takes minutes to start Scala's compiler (the page says so)",
      );
      await page.goto("/languages/");
      await page.getByRole("button", { name: label, exact: true }).click();
      await page.getByRole("button", { name: /^Run/ }).first().click();
      await expect(page.locator("#switch .pg-output")).toContainText(answer, {
        timeout: 200_000,
      });
    });
  }

  test("the chosen language is kept in the address", async ({ page }) => {
    await page.goto("/languages/");
    await page.getByRole("button", { name: "Lua", exact: true }).click();
    await expect(page).toHaveURL(/#lua$/);
    await page.reload();
    await expect(page.getByRole("button", { name: "Lua", exact: true })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
  });
});
