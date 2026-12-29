// The front page: what its playgrounds and demos do when a reader uses them.
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

const tile = (title: string) => `[data-tile]:has(h3:text-is("${title}"))`;

test("the first playground shows its result, and runs what the reader changes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveAccessibleName("Make code playable");
  const python = await ready(page, "#first-python");
  await expect(page.locator("#first-python")).toContainText("22 h");
  await python.setCode("print(6 * 7)");
  await page.locator("#first-python").getByRole("button", { name: /^Run/ }).click();
  await expect(page.locator("#first-python")).toContainText("42");

  await page.getByRole("tab", { name: "HTML" }).first().click();
  const html = await ready(page, "#first-html");
  await html.setCode("<h1>Hi there</h1>");
  await page.locator("#first-html").getByRole("button", { name: /^Run/ }).click();
  await expect.poll(async () => (await html.output("page")).items.length).toBeGreaterThan(0);
});

test("an exercise is checked, and gives its hint and solution", async ({ page }) => {
  await page.goto("/");
  await ready(page, "#leap");
  const exercise = page.locator("#leap");
  await exercise.getByRole("button", { name: /^Check/ }).click();
  await expect(exercise).toContainText("2 of 3");
  await exercise.getByRole("button", { name: /^Hint/ }).click();
  await expect(exercise).toContainText("What is special");
  await exercise.getByRole("button", { name: "Solution", exact: true }).click();
  await exercise.getByRole("button", { name: "Use the solution" }).click();
  await exercise.getByRole("button", { name: /^Check/ }).click();
  await expect(exercise).toContainText("3 of 3");
});

test("a tile shows its source and its demo in turn", async ({ page }) => {
  await page.goto("/");
  const name = "Results before Run";
  const flip = page.getByRole("button", { name: `Source of ${name}` });
  await flip.click();
  await expect(flip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`${tile(name)} .source`)).toBeVisible();
  await expect(page.locator(`${tile(name)} .source`)).toContainText("precompute");
  await expect(page.locator(`${tile(name)} .demo`)).toBeHidden();
  await flip.click();
  await expect(page.locator(`${tile(name)} .demo`)).toBeVisible();
});

test("the drawn editor gives way to a real one at the first Run", async ({ page }) => {
  await page.goto("/");
  const help = page.locator("[data-help]");
  await help.getByRole("tab", { name: "Types" }).click();
  await expect(help).toContainText("const emma: Book");
  await help.locator("[data-start]").click();
  const real = page.locator("#help");
  await expect(real).toBeVisible();
  await expect(real).toContainText("undefined");
  await expect(real.getByRole("button", { name: /^Run/ })).toBeFocused();
  await help.getByRole("tab", { name: "Errors" }).click();
  await expect(real).toBeHidden();
});

test("a preset, the slider and the proof change what is shown", async ({ page }) => {
  await page.goto("/");
  await ready(page, "#look");
  const ground = () => page.locator("#look").evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await ground();
  await page.getByRole("radio", { name: "Gruvbox" }).press("Space");
  await expect.poll(ground).not.toBe(before);

  const triangle = await ready(page, "#triangle");
  await page.locator("[data-slider]").fill("4");
  await expect(page.locator("[data-dots] > i")).toHaveCount(4);
  expect(await triangle.code()).toContain("n = 4");
  await triangle.run("run");
  await page.locator("[data-slider]").fill("5");
  await expect(page.locator("#triangle")).toContainText("15");

  await ready(page, "#proof");
  const proof = page.locator("#proof");
  const goals = proof.locator("[part~=output]");
  await expect(goals).toContainText("n + 0 = n");
  await expect(goals).not.toContainText("2 goals");
  await proof.getByRole("button", { name: "Step", exact: true }).click();
  await expect(goals).toContainText("0 + 0 = 0");
});

test("on a phone the menu leads on, and the demos come in two parts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-tile]:visible")).toHaveCount(5);
  await page.getByRole("button", { name: "Show 5 more" }).click();
  await expect(page.locator("[data-tile]:visible")).toHaveCount(10);
  await page.getByRole("button", { name: "Menu" }).click();
  await page
    .getByRole("navigation", { name: "Menu" })
    .getByRole("link", { name: "Examples" })
    .click();
  await expect(page).toHaveURL(/\/examples\/$/);
});

test("without scripts the page shows its programs, their results and no dead control", async ({
  browser,
  baseURL,
}) => {
  const context = await browser.newContext({
    ...(baseURL ? { baseURL } : {}),
    javaScriptEnabled: false,
  });
  const page = await context.newPage();
  await page.goto("/");
  await expect(page.locator("#first-python")).toContainText("coffee = 200");
  await expect(page.locator("#first-python")).toContainText("22 h");
  await expect(page.locator("[data-tile]:visible")).toHaveCount(10);
  for (const control of await page.locator(".only-scripts").all())
    await expect(control).toBeHidden();
  await context.close();
});

test("the brace rides once by itself, again at a press, and not with reduced motion", async ({
  page,
}) => {
  const rider = page.getByRole("button", { name: "Ride again" });
  /**
   * The ride that is running, or that a press begins where chance gives `value`: its milliseconds, 0 for
   * none, whether it has the effects of the rare one, and whether the page then scrolls sideways. All in
   * one go, since a slow machine may see the end of a ride before the next question. It ends the ride.
   */
  const ride = (value?: number) =>
    page.locator("[data-rider]").evaluate((element, value) => {
      if (value !== undefined) {
        Math.random = () => value;
        (element as HTMLElement).click();
      }
      const ride = element.getAnimations().find((animation) => !("animationName" in animation));
      const seen = {
        long: Number(ride?.effect?.getComputedTiming().duration ?? 0),
        rare: document.querySelector(".effects") !== null,
        wide: document.documentElement.scrollWidth > innerWidth,
      };
      // The body and the letters are animations of their own.
      if (ride) for (const animation of document.getAnimations()) animation.finish();
      return seen;
    }, value);
  await page.addInitScript(() => {
    Math.random = () => 0.5;
  });
  await page.goto("/");
  await expect.poll(async () => (await ride()).long).toBeGreaterThan(2000);
  const place = await rider.boundingBox();
  for (const [value, rare] of [
    [0.6, false],
    [0.01, true],
  ] as const) {
    const seen = await ride(value);
    expect(seen).toEqual({ long: expect.any(Number), rare, wide: false });
    expect(seen.long).toBeGreaterThan(2000);
    expect(seen.long).toBeLessThan(5000);
    expect(await rider.boundingBox()).toEqual(place);
    await expect(page.locator(".effects")).toHaveCount(0);
  }

  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload();
  await expect(page.locator("[data-rider]")).toBeVisible();
  await expect(page.locator("[data-rider]")).toHaveAttribute("inert");
  await page.waitForTimeout(500);
  expect((await ride()).long).toBe(0);
});
