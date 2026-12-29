// The examples for documentation, data and apps: what the pages' own scripts
// and islands add to a playground.
import type { Page } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

const run = (page: Page, id: string) =>
  page.locator(id).getByRole("button", { name: /^Run/ }).click();

test("the app draws what the program prints, and changes the program", async ({ page }) => {
  await page.goto("/examples/an-editor-in-your-app/");
  const app = page.locator(".own-app");
  const staircase = app.getByRole("button", { name: "A staircase" });
  await staircase.click();
  await expect(staircase).toHaveAttribute("aria-pressed", "true");
  const editor = await ready(page, "#own-app");
  await expect.poll(() => editor.code()).toContain("range(3)");
  await editor.setCode('print("→→→→→↑↑")');
  await expect(app).toContainText("16 characters");
  await expect(staircase).toHaveAttribute("aria-pressed", "false");
  await run(page, "#own-app");
  await expect(app.getByRole("img", { name: /reached the flower/ })).toBeVisible();
});

test("a program is kept over HTTP, comes back, and is forgotten", async ({ page }) => {
  await page.goto("/examples/programs-kept-on-your-server/");
  const asked = page.locator(".kept li");
  await expect(asked.first()).toContainText("GET 404");
  await ready(page, "#lesson");
  const line = page.locator("#lesson .cm-line", { hasText: "for n in" });
  await line.click();
  await page.keyboard.press("End");
  await page.keyboard.type("  # mine");
  await expect(asked.last()).toContainText("PUT 200");
  await expect(page.locator(".kept .code pre")).toContainText("# mine");
  await page.getByRole("button", { name: "Open the page again" }).click();
  await expect(asked.last()).toContainText("GET 200");
  await ready(page, "#lesson");
  await expect(line).toContainText("# mine");
  await page.locator("#lesson").getByRole("button", { name: "Reset" }).click();
  await expect(asked.last()).toContainText("DELETE 204");
  await expect(line).not.toContainText("# mine");
});

test("the program reads the file that the reader chooses", async ({ page }) => {
  await page.goto("/examples/the-readers-own-file/");
  await ready(page, "#table");
  await page.getByLabel("Choose a CSV file").setInputFiles({
    name: "trees.csv",
    mimeType: "text/csv",
    buffer: Buffer.from("tree,metres\noak,30\nfir,60\n"),
  });
  await expect(page.locator("[data-file-name]")).toHaveText("trees.csv");
  await expect(page.locator("#table [part~=output]")).toContainText("metres: 30 to 60, mean 45");
});

test("a look and its style sheet are chosen together", async ({ page }) => {
  await page.goto("/examples/your-own-look/");
  await ready(page, "#look");
  const ground = () => page.locator("#look").evaluate((el) => getComputedStyle(el).backgroundColor);
  const nord = await ground();
  await page.getByRole("radio", { name: "Terminal" }).press("Space");
  await expect(page.getByRole("tab", { name: "Terminal" })).toHaveAttribute(
    "aria-selected",
    "true",
  );
  expect(await ground()).toBe("rgb(7, 19, 12)");
  await page.getByRole("tab", { name: "Nord" }).click();
  await expect(page.getByRole("radio", { name: "Nord" })).toBeChecked();
  expect(await ground()).toBe(nord);
});

test("two editors have one text and one result", async ({ page }) => {
  await page.goto("/examples/two-people-one-program/");
  const ada = await ready(page, "#pair-ada");
  const alan = await ready(page, "#pair-alan");
  await ada.setCode('console.log("from Ada")');
  await expect.poll(() => alan.code()).toBe('console.log("from Ada")');
  await run(page, "#pair-alan");
  for (const id of ["#pair-ada", "#pair-alan"])
    await expect(page.locator(`${id} [part~=output]`)).toContainText("from Ada");
});

test("a page stands beside its source, and nothing below the source", async ({ page }) => {
  await page.goto("/examples/a-web-page-beside-its-source/");
  const ticket = await ready(page, "#ticket");
  await expect(page.locator("#ticket [part~=output]")).toBeHidden();
  await ticket.setCode("<h1>Hi there</h1>");
  await run(page, "#ticket");
  const frame = page.frameLocator("paidia-output iframe");
  await expect(frame.locator("body")).toBeAttached();
  await expect.poll(async () => JSON.stringify(await ticket.output("page"))).toContain("Hi there");
  // The style sheet is a playground of its own, and the page has its text where it links it.
  await ticket.setCode('<link rel="stylesheet" href="ticket.css"><h1>Hi there</h1>');
  const style = await ready(page, "#style");
  await style.setCode("h1 { color: rebeccapurple }");
  await expect
    .poll(async () => JSON.stringify(await ticket.output("page")))
    .toContain("rebeccapurple");
});

test("a chart is drawn from the rows of the query, also of a changed one", async ({ page }) => {
  await page.goto("/examples/from-a-query-to-a-chart/");
  const query = await ready(page, "#winners");
  await query.setCode("SELECT 'Ann' AS winner, 10.65 AS seconds;");
  const chart = await ready(page, "#chart");
  await chart.setCode('rows <- read.csv("speed.csv")\nprint(rows$seconds)');
  await run(page, "#chart");
  await expect(page.locator("#chart [part~=output]")).toContainText("10.65", { timeout: 60_000 });
});

test("a part of the diagram leads to its places in the text", async ({ page }) => {
  await page.goto("/examples/a-diagram/");
  await ready(page, "#lamp");
  await run(page, "#lamp");
  await page
    .locator("#lamp")
    .getByRole("button", { name: /bulb work/i })
    .click();
  await expect(page.locator("#lamp .cm-content .pg-linked").first()).toHaveText(/bulb/);
});

test("the page's own button runs the program, and the empty output names it", async ({ page }) => {
  await page.goto("/examples/a-button-of-your-own/");
  await ready(page, "#dice");
  const output = page.locator("#dice [part~=output]");
  await expect(output).toContainText("Press Roll the dice.");
  await page.getByRole("button", { name: "Roll the dice" }).click();
  await expect(output).toContainText(/\d \+ \d = \d+/);
});
