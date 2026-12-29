// The examples for teaching and for articles: what their own scripts and controls do.
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

test("the slides go on with the buttons and the keys, and stop at the last", async ({ page }) => {
  await page.goto("/examples/slides-for-a-lecture/");
  const place = page.locator(".deck output");
  await expect(place).toHaveText("1 of 3");
  await page.getByRole("button", { name: "Next" }).click();
  await expect(place).toHaveText("2 of 3");
  await page.locator(".slides").focus();
  await page.keyboard.press("ArrowRight");
  await expect(place).toHaveText("3 of 3");
  await expect(page.getByRole("button", { name: "Next" })).toHaveAttribute("aria-disabled", "true");
  await page.getByRole("button", { name: "Back" }).click();
  await expect(place).toHaveText("2 of 3");
});

test("the homework shows what a server would get, once it has a name", async ({ page }) => {
  await page.goto("/examples/homework-that-is-handed-in/");
  const program = await ready(page, "#homework");
  await program.setCode("print(*range(2, 21, 2))");
  const server = page.locator("[data-server]");
  await page.getByRole("button", { name: "Hand in" }).click();
  await expect(server).toContainText("Nothing yet.");
  await page.getByLabel("Your name").fill("Ada");
  await page.getByRole("button", { name: "Hand in" }).click();
  await expect(server.locator("[data-field=student]")).toHaveText("Ada");
  await expect(server.locator("[data-field=program]")).toHaveText("print(*range(2, 21, 2))");
});

test("the work is still there after the page loads again, until Reset", async ({ page }) => {
  await page.goto("/examples/work-that-is-still-there-tomorrow/");
  const project = page.locator("#project");
  await ready(page, "#project");
  await project.getByRole("textbox").click();
  await page.keyboard.press("ControlOrMeta+a");
  await page.keyboard.type("print(42)");
  await expect.poll(() => page.evaluate(() => JSON.stringify(localStorage))).toContain("print(42)");
  await page.getByRole("link", { name: "Load this page again" }).click();
  await expect(project.getByRole("textbox")).toHaveText("print(42)");
  await project.getByRole("button", { name: "Reset" }).click();
  await expect(project.getByRole("textbox")).toContainText("This is");
});

test("the worksheet has lines and no buttons on paper, and is printed alone", async ({ page }) => {
  await page.goto("/examples/a-worksheet-to-print/");
  const run = page.locator("#list-1").getByRole("button", { name: /^Run/ });
  const lines = page.locator(".lines").first();
  await expect(run).toBeVisible();
  await expect(lines).toBeHidden();
  await page.getByText("On paper", { exact: true }).click();
  await expect(run).toBeHidden();
  await expect(lines).toBeVisible();
  await page.getByText("On the screen", { exact: true }).click();
  await page.emulateMedia({ media: "print" });
  await expect(run).toBeHidden();
  await expect(lines).toBeVisible();
  await expect(page.locator("h1")).toBeHidden();
  await expect(page.locator("footer")).toBeHidden();
});

test("the steps of the run are there without a press", async ({ page }) => {
  await page.goto("/examples/the-steps-of-a-run/");
  await ready(page, "#fact");
  const steps = page.locator("paidia-output");
  await expect(steps).toContainText("Step 1 of");
  await steps.getByRole("button", { name: "Next" }).click();
  await expect(steps).toContainText("Step 2 of");
});

test("a phrase of the text marks its place in the code", async ({ page }) => {
  await page.goto("/examples/words-that-point-at-code/");
  await ready(page, "#gcd");
  await page.getByRole("button", { name: "the remainder" }).focus();
  await expect(page.locator("#gcd .cm-content .pg-linked")).toHaveText("a % b");
});

test("the experiment runs with the noise that the reader sets", async ({ page }) => {
  await page.goto("/examples/an-experiment-with-settings/");
  await ready(page, "#bell");
  const noise = page.locator("#bell").getByLabel(/Noise/);
  await expect(noise).toHaveValue("5");
  await noise.fill("0");
  await page.locator("#bell").getByRole("button", { name: /^Run/ }).click();
  const output = page.locator("#bell [part~=output]");
  await expect(output.getByRole("img", { name: /00/ })).toBeVisible();
});

test("a tune is drawn at once and sounds only on the reader's press", async ({ page }) => {
  await page.goto("/examples/music-with-its-score/");
  await ready(page, "#tune");
  const output = page.locator("#tune [part~=output]").first();
  await expect(output.getByRole("button", { name: "Play" })).toBeVisible();
  await expect(page.locator("#tune").getByRole("button", { name: /^bar 1, beat 1/ })).toBeVisible();
});

test("the result follows the sliders after the reader's first Run", async ({ page }) => {
  await page.goto("/examples/a-result-with-a-slider/");
  const result = page.locator("paidia-output");
  await expect(result).toContainText("14,009");
  await page.getByRole("slider", { name: "Years" }).fill("20");
  await expect(result).toContainText("14,009");
  await result.getByRole("button", { name: /^Run/ }).click();
  await expect(result).toContainText("32,912");
  await page.getByRole("slider", { name: "Years" }).fill("10");
  await expect(result).toContainText("14,009");
});

test("the change is shown side by side or in one block", async ({ page }) => {
  await page.goto("/examples/before-and-after/");
  await expect(page.locator("#after")).toBeVisible();
  await page.getByRole("tab", { name: "In one block" }).click();
  await expect(page.locator("#after")).toBeHidden();
  await ready(page, "#change");
  await expect(page.locator("#change")).toContainText("words.entries()");
});

test("the code of an answer runs on the reader's press, and no script starts it before", async ({
  page,
}) => {
  await page.goto("/examples/code-by-somebody-else/");
  await ready(page, "#answer paidia-playground");
  const answer = page.locator("#answer paidia-playground");
  const script = page.getByRole("button", { name: "Let a script run it" });
  await script.click();
  await expect(page.locator("[data-said]")).toHaveText("Refused: the code is not the page's own.");
  await answer.getByRole("button", { name: /^Run/ }).click();
  await expect(answer).toContainText("'to': 2");
});
