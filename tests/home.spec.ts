// The front page: what its playgrounds and demos do when a reader uses them.
import { playground } from "@paidia/core/testing";
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

const tile = (title: string) => `[data-tile]:has(h3:text-is("${title}"))`;

test("the first playground shows its result, and runs what the reader changes", async ({
  page,
}) => {
  await page.goto("/");
  await expect(page.locator("h1")).toHaveAccessibleName("Make code playable");
  const python = await ready(page, "#first-python");
  await expect(page.locator("#first-python")).toContainText("███████ 7");
  await python.setCode("print(6 * 7)");
  await page.locator("#first-python").getByRole("button", { name: /^Run/ }).click();
  await expect(page.locator("#first-python")).toContainText("42");

  await page.getByRole("tab", { name: "HTML" }).first().click();
  const html = await ready(page, "#first-html");
  await html.setCode("<h1>Hi there</h1>");
  await page.locator("#first-html").getByRole("button", { name: /^Run/ }).click();
  await expect.poll(async () => (await html.output("page")).items.length).toBeGreaterThan(0);
});

test("a challenge is checked by itself, and gives its hint and solution", async ({ page }) => {
  await page.goto("/");
  // The programs that run by themselves take turns, from the top of the page.
  await playground(page, "#first-python").settled("run");
  const challenge = page.locator("#brackets");
  await challenge.scrollIntoViewIfNeeded();
  await expect(challenge).toContainText("2 of 4");
  await challenge.getByRole("button", { name: /^Hint/ }).click();
  await expect(challenge).toContainText("the closing one");
  await challenge.getByRole("button", { name: "Solution", exact: true }).click();
  await challenge.getByRole("button", { name: "Use the solution" }).click();
  await challenge.getByRole("button", { name: /^Check/ }).click();
  await expect(challenge).toContainText("4 of 4");
});

for (const width of [390, 1440])
  test(`the tabs of a group have one size, at ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    const more = page.getByRole("button", { name: "Show 3 more" });
    if (await more.isVisible()) await more.click();
    const groups = page.locator("paidia-tabs.even");
    await expect(groups).toHaveCount(4);
    for (const group of await groups.all()) {
      const sizes = new Set<string>();
      const tabs = group.getByRole("tab");
      // `all()` does not wait for the first one.
      await expect(tabs.first()).toBeVisible();
      for (const tab of await tabs.all()) {
        await tab.click();
        const { width, height } = (await group.boundingBox()) ?? { width: 0, height: 0 };
        sizes.add(`${width} x ${height}`);
      }
      expect([...sizes]).toHaveLength(1);
    }
  });

test("a tile shows its source and its demo in turn", async ({ page }) => {
  await page.goto("/");
  const name = "Save and share";
  const flip = page.getByRole("button", { name: `Source of ${name}` });
  await flip.click();
  await expect(flip).toHaveAttribute("aria-pressed", "true");
  await expect(page.locator(`${tile(name)} .source`)).toBeVisible();
  await expect(page.locator(`${tile(name)} .source`)).toContainText("share");
  await expect(page.locator(`${tile(name)} .demo`)).toBeHidden();
  await flip.click();
  await expect(page.locator(`${tile(name)} .demo`)).toBeVisible();
});

test("the drawn editor gives way to a real one at the first Run", async ({ page }) => {
  await page.goto("/");
  const help = page.locator("[data-help]");
  await help.getByRole("tab", { name: "Types" }).click();
  await expect(help).toContainText("const area: number");
  await help.locator("[data-start]").click();
  const real = page.locator("#help");
  await expect(real).toBeVisible();
  await expect(real).toContainText("NaN m²");
  await expect(real.getByRole("button", { name: /^Run/ })).toBeFocused();
  await help.getByRole("tab", { name: "Errors" }).click();
  await expect(real).toBeHidden();
});

test("a preset, the slider, a drag and the proof change what is shown", async ({ page }) => {
  await page.goto("/");
  await ready(page, "#look");
  const ground = () => page.locator("#look").evaluate((el) => getComputedStyle(el).backgroundColor);
  const before = await ground();
  await page.getByRole("radio", { name: "Gruvbox" }).press("Space");
  await expect.poll(ground).not.toBe(before);

  const moon = await ready(page, "#moon");
  await expect(page.locator("#moon")).toContainText("26%");
  const lit = page.locator("[data-lit]");
  const crescent = await lit.getAttribute("d");
  await page.locator("[data-slider]").fill("15");
  await expect(lit).not.toHaveAttribute("d", String(crescent));
  await expect(page.locator("#moon")).toContainText("100%");
  expect(await moon.code()).toContain("day = 15");
  await page.locator("[data-slider]").fill("22");
  await expect(page.locator("#moon")).toContainText("51%");

  const chart = await ready(page, "#chart");
  const picture = page.locator("#chart [part~=item-svg]:visible");
  await picture.scrollIntoViewIfNeeded();
  await expect
    .poll(() => page.locator("#chart").evaluate((el) => el.matches(":state(ready)")))
    .toBe(true);
  await picture.hover();
  await page.mouse.down();
  const { x, y } = (await picture.boundingBox()) ?? { x: 0, y: 0 };
  await page.mouse.move(x, y, { steps: 5 });
  await page.mouse.up();
  await expect.poll(() => chart.code()).not.toContain("theta = 140");
  await expect(page.locator("#chart")).not.toHaveAttribute("data-driven");
  await expect(picture).toBeVisible();

  await page.getByRole("tab", { name: "Proof" }).click();
  await ready(page, "#proof");
  const proof = page.locator("#proof");
  const goals = proof.locator("[part~=output]");
  await expect(goals).toContainText("exists m : nat, n < m");
  await proof.getByRole("button", { name: "Step", exact: true }).click();
  await expect(goals).toContainText("n < S n");
});

test("on a phone the menu leads on, and the demos come in two parts", async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 844 });
  await page.goto("/");
  await expect(page.locator("[data-tile]:visible")).toHaveCount(5);
  await page.getByRole("button", { name: "Show 3 more" }).click();
  await expect(page.locator("[data-tile]:visible")).toHaveCount(8);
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
  await expect(page.locator("#first-python")).toContainText("most_common(8)");
  await expect(page.locator("#first-python")).toContainText("███████ 7");
  await expect(page.locator("[data-tile]:visible")).toHaveCount(8);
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
