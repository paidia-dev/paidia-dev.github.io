// The documents in a browser: the two lists beside the text, the copy as Markdown, the filter of
// /docs/, a phone. What the pages say and where their links lead is a unit test (src/lib/docs.test.ts).
import { expect, test } from "./fixtures.ts";

test("the lists show the document and the heading that the reader is at", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/exercises/");
  const documents = page.getByRole("navigation", { name: "Documents", exact: true });
  await expect(documents.getByRole("link", { name: "Exercises" })).toHaveAttribute(
    "aria-current",
    "page",
  );
  await expect(documents.locator("details[open]")).toHaveCount(1);

  const contents = page.getByRole("navigation", { name: "On this page" });
  const entry = (name: string) => contents.getByRole("link", { name, exact: true });
  await expect(entry("Your first exercise")).toHaveAttribute("aria-current", "location");
  await entry("When all tests pass").click();
  await expect(page).toHaveURL(/#when-all-tests-pass$/);
  await expect(entry("When all tests pass")).toHaveAttribute("aria-current", "location");
  await expect(contents.locator("[aria-current]")).toHaveCount(1);
  // Both lists stay beside the text.
  await expect(documents).toBeInViewport();
  await expect(entry("Your first exercise")).toBeInViewport();

  await page.getByRole("link", { name: "Next: Outputs" }).click();
  await expect(page.getByRole("heading", { level: 1, name: "Outputs" })).toBeVisible();
});

test("a long document unfolds the headings of the part that the reader is at", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/docs/elements/#attributes-of-paidia-output");
  const contents = page.getByRole("navigation", { name: "On this page" });
  await expect(contents.locator("[aria-current]")).toHaveText("Attributes");
  await expect(contents.locator("[aria-current]")).toBeInViewport();
  await expect(contents.getByRole("link", { name: "compare", exact: true })).toBeVisible();
  await expect(contents.getByRole("link", { name: "Commands", exact: true })).toBeHidden();
});

test("a press copies the document as Markdown", async ({ page }) => {
  await page.addInitScript(() => {
    Object.defineProperty(navigator.clipboard, "write", {
      value: async ([item]: ClipboardItem[]) => {
        const text = await (await item?.getType("text/plain"))?.text();
        document.documentElement.dataset["copied"] = text ?? "";
      },
    });
  });
  await page.goto("/docs/exercises/");
  await page.getByRole("button", { name: "Copy as Markdown" }).click();
  await expect(page.locator("html")).toHaveAttribute("data-copied", /^# Exercises\n\nAn exercise/);
});

test("on a phone a button opens each list, and a wide table scrolls in its own box", async ({
  page,
}) => {
  await page.setViewportSize({ width: 390, height: 812 });
  await page.goto("/docs/hosts/");
  const documents = page.getByRole("navigation", { name: "Documents", exact: true });
  await expect(documents).toBeHidden();
  await page.getByRole("button", { name: "All documents" }).click();
  await expect(documents.getByRole("link", { name: "Headers for your host" })).toBeVisible();
  await page.getByRole("button", { name: "All documents" }).click();
  await expect(documents).toBeHidden();

  await page.getByRole("button", { name: "On this page" }).click();
  await page
    .getByRole("navigation", { name: "On this page" })
    .getByRole("link", { name: "Threads", exact: true })
    .click();
  await expect(page.getByRole("heading", { name: "Threads", exact: true })).toBeInViewport();
  await expect(page.getByRole("button", { name: "On this page" })).toHaveAttribute(
    "aria-expanded",
    "false",
  );
  const widths = await page.evaluate(() => {
    const box = document.querySelector(".table-box.three, .table-box.wide");
    return {
      page: document.documentElement.scrollWidth,
      box: box?.clientWidth ?? 0,
      table: box?.scrollWidth ?? 0,
    };
  });
  expect(widths.page).toBe(390);
  expect(widths.table).toBeGreaterThan(widths.box);
});

test("the field of /docs/ finds a document by what it is about", async ({ page }) => {
  await page.goto("/docs/");
  const rows = page.locator("[data-find]");
  await page.getByRole("searchbox", { name: "Find a document" }).fill("nginx");
  await expect(rows.filter({ visible: true })).toHaveCount(1);
  await page.getByRole("link", { name: "Headers for your host" }).click();
  await expect(page).toHaveURL(/\/docs\/hosts\/$/);
});

test("agents find the documents, and old addresses lead on", async ({ request }) => {
  const llms = await (await request.get("/llms.txt")).text();
  expect(llms).toMatch(/^# Paidia\n\n> /);
  expect(llms).toContain("](https://paidia-dev.github.io/docs/exercises.md): ");
  const old = await (await request.get("/docs/sites.md")).text();
  expect(old).toContain("https://paidia-dev.github.io/docs/first-playground.md");
  expect(await (await request.get("/docs/model/")).text()).toContain("url=/docs/scripts/");
});

test.describe("without scripts", () => {
  test.use({ javaScriptEnabled: false });
  test("the list of the documents is open on a phone", async ({ page }) => {
    await page.setViewportSize({ width: 390, height: 812 });
    await page.goto("/docs/exercises/");
    await expect(page.locator("#documents")).toBeVisible();
    await expect(page.locator(".opener")).toHaveCount(2);
    await expect(page.locator(".opener").first()).toBeHidden();
  });
});
