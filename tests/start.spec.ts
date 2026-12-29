// "Add it to your site": a choice changes the steps, and a link keeps it.
import { expect, test } from "./fixtures.ts";

test("the steps follow the site, the languages and the host, and the address keeps them", async ({
  page,
}) => {
  await page.goto("/start/");
  const steps = page.locator("[data-steps]");
  await expect(steps).toContainText("<paidia-playground");
  await page.getByRole("radio", { name: "React", exact: true }).check();
  await page.getByRole("checkbox", { name: "SQL", exact: true }).check();
  await page.getByRole("radio", { name: "Netlify", exact: true }).check();
  const chosen = async () => {
    await expect(steps.locator("li:visible").first()).toContainText("@paidia/react");
    await expect(steps.locator("li:visible").first()).toContainText("@paidia/lang-sql");
    await expect(steps.locator("li:visible").last()).toContainText("Netlify");
    await expect(steps.locator("li:visible").last()).toContainText("verify dist --base");
  };
  await chosen();
  await page.reload();
  await chosen();
  await expect(page.getByRole("checkbox", { name: "Python", exact: true })).toBeChecked();
});

test("a page that is one file has no host", async ({ page }) => {
  await page.goto("/start/?site=file&language=sql&host=netlify");
  const steps = page.locator("[data-steps] li:visible");
  await expect(steps).toHaveCount(3);
  await expect(steps.last()).toContainText("to-take-home.html node_modules/@paidia/lang-sql");
  await expect(page.getByRole("radio", { name: "Netlify" })).toBeHidden();
});

test("the button copies the code of a step", async ({ page, browserName }) => {
  if (browserName === "chromium")
    await page.context().grantPermissions(["clipboard-read", "clipboard-write"]);
  await page.goto("/start/?site=vue&language=python");
  const step = page.locator("[data-steps] li:visible").first();
  await step.getByRole("button", { name: "Copy" }).click();
  await expect(page.locator("[data-live]")).toHaveText("Copied");
  await expect(step.locator("[data-copy]")).toHaveAttribute("data-done", "true");
});
