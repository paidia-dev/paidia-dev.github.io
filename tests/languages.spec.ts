// The languages: the list that a reader searches, narrows and sorts, and the page of one language.
import type { Locator } from "@playwright/test";
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

const names = (rows: Locator) => rows.locator("[data-name]").allInnerTexts();

test("the front page's search leads to the list, with the best fit first", async ({ page }) => {
  await page.goto("/");
  await page.locator("main").getByRole("searchbox").fill("golang");
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/languages\/\?q=golang$/);
  const rows = page.locator("tbody tr:visible");
  await expect(rows).toHaveCount(1);
  expect(await names(rows)).toEqual(["Go"]);

  const field = page.getByRole("searchbox", { name: "Find a language" });
  await expect(field).toHaveValue("golang");
  await field.fill("scr");
  await expect(rows.locator("mark").first()).toHaveText("Scr");
  await expect(page).toHaveURL(/\?q=scr$/);
  await field.fill("kotlin");
  await expect(rows).toHaveCount(0);
  await expect(page.getByText("No language by that name.")).toBeVisible();
  await expect(page.locator("[data-live]")).toHaveText("0 languages");
});

test("a kind and an order are in the address, and a screen reader hears them", async ({ page }) => {
  await page.goto("/languages/");
  const rows = page.locator("tbody tr:visible");
  const all = await names(rows);
  await page.getByRole("radio", { name: "Systems" }).check();
  await expect(page).toHaveURL(/\?kind=systems$/);
  const systems = await names(rows);
  expect(systems.length).toBeLessThan(all.length);
  expect(systems).toEqual(all.filter((name) => systems.includes(name)));
  await expect(page.getByText(`${systems.length} languages`).first()).toBeVisible();

  const smallest = page.getByRole("button", { name: "Smallest first" });
  await smallest.click();
  await expect(page.locator("[data-live]")).toHaveText(
    `${systems.length} languages, Smallest first`,
  );
  await expect(page.getByRole("columnheader", { name: "Download" })).toHaveAttribute(
    "aria-sort",
    "ascending",
  );
  const sizes = await rows.evaluateAll((list) => list.map((row) => Number(row.dataset["size"])));
  expect(sizes).toEqual(sizes.toSorted((a, b) => a - b));

  await page.reload();
  await expect(smallest).toHaveAttribute("aria-pressed", "true");
  await expect(page.getByRole("radio", { name: "Systems" })).toBeChecked();
  await expect(rows).toHaveCount(systems.length);
  // A language of another kind is found all the same.
  await page.getByRole("searchbox", { name: "Find a language" }).fill("python");
  await expect(page.getByRole("radio", { name: "All" })).toBeChecked();
  expect((await names(rows))[0]).toBe("Python");
});

test("without scripts the whole list stands there, and no control that does nothing", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    javaScriptEnabled: false,
    ...(baseURL ? { baseURL } : {}),
  });
  const page = await context.newPage();
  await page.goto("/languages/");
  const rows = await page.locator("tbody tr").count();
  await expect(page.getByText(`${rows} languages`)).toBeVisible();
  await expect(page.locator("main").getByRole("button", { name: "A to Z" })).toBeHidden();
  await expect(page.locator("main").getByRole("searchbox")).toBeHidden();
  await context.close();
});

test("a language's page runs its program and leads to the steps for it", async ({ page }) => {
  await page.goto("/languages/lua/");
  const lua = await ready(page, "#program");
  await lua.setCode('print(string.rep("ab", 3))');
  await page.locator("#program").getByRole("button", { name: /^Run/ }).click();
  await expect(page.locator("#program")).toContainText("ababab");
  await page.getByRole("link", { name: "All steps for your site" }).click();
  await expect(page.locator('input[name="language"][value="lua"]')).toBeChecked();
  await expect(page.locator('input[name="language"]:checked')).toHaveCount(1);
});

test("Rust's page marks the mistake in the program", async ({ page }) => {
  await page.goto("/languages/rust/");
  const rust = await ready(page, "#program");
  await page
    .locator("#program")
    .getByRole("button", { name: /^Activate/ })
    .click();
  await expect
    .poll(async () => JSON.stringify(await rust.diagnostics()), { timeout: 60_000 })
    .toContain("missing match arm: `Docked { .. }` not covered");
});

test("a proof opens on its first goal, and steps without an engine", async ({ page }) => {
  // An engine runs in a frame, from files in this directory.
  const engine: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/paidia/blobs/")) engine.push(request.url());
  });
  await page.goto("/languages/rocq/");
  await ready(page, "#program");
  const proof = page.locator("#program");
  const goals = proof.locator("[part~=output]");
  await expect(goals).toContainText(/forall n : nat,\s+let \(a, b\) := pay n in/);
  await proof.getByRole("button", { name: "Step", exact: true }).click();
  await expect(goals).toContainText(/let \(a, b\) := pay 0 in\s+3 \* a \+ 5 \* b = 8 \+ 0/);
  expect(engine).toEqual([]);
  await expect(page.locator("iframe")).toHaveCount(0);
});

test("a language that does not run here shows recorded results, and says so", async ({ page }) => {
  await page.goto("/languages/elixir/");
  const program = page.locator("main paidia-playground");
  const printed = program.getByText("Most first choices:");
  const tree = program.getByText(":__block__");
  // The words are in the program too, in what it prints and in its tree.
  await expect(printed.filter({ visible: true })).toHaveCount(2);
  await expect(tree.first()).toBeHidden();
  await program.getByRole("tab", { name: "Quoted expression" }).click();
  await expect(tree.first()).toBeVisible();
  await expect(printed.nth(1)).toBeHidden();
  await expect(program.getByRole("button")).toHaveCount(0);
  await expect(page.getByText("These are the results of an earlier run.")).toBeVisible();
});

test("a tab runs the program on that engine, and its card says how long it took", async ({
  page,
}) => {
  await page.goto("/languages/ocaml/");
  const ocaml = await ready(page, "#program");
  await ocaml.setCode("let () = print_int (6 * 7)");
  await page.getByRole("radio", { name: "JavaScript" }).check();
  await page.locator("#program").getByRole("button", { name: /^Run/ }).click();
  await expect(page.locator("#program")).toContainText("42");
  const card = page.locator(".card", { hasText: "older browsers" });
  await expect(card).toContainText("Shown above");
  await expect(card).toContainText(/Your last run took \d/);
});

test("an engine that needs a server shows its recording in the playground's place", async ({
  page,
}) => {
  await page.goto("/languages/rocq/");
  await ready(page, "#program");
  await page.getByRole("button", { name: "See a run: On your server" }).click();
  await expect(page.getByRole("radio", { name: "On your server" })).toBeFocused();
  await expect(page.locator("#program")).toBeHidden();
  await expect(page.getByText("Goal 2 of 2")).toBeVisible();
  await page.getByRole("tab", { name: "exists p => //." }).click();
  await expect(page.getByText("Goal 2 of 2")).toBeHidden();
  await expect(page.getByText("These are the results of an earlier run.")).toBeVisible();
  await page.getByRole("radio", { name: "In the browser" }).check();
  await expect(page.locator("#program")).toBeVisible();
});
