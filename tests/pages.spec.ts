import type { Playground } from "@paidia/core";
import { DEMOS } from "../src/lib/site.ts";
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

test.describe("linked outputs", () => {
  test("the proof and the verdict are panes placed by the page", async ({ page }) => {
    await page.goto("/linked/");
    await ready(page, "#linked-code");
    await page.locator(".verdict").getByRole("button", { name: /^Run/ }).click();
    await page.locator(".linked-side").getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator(".linked-side .pg-item").first()).toBeVisible({ timeout: 90_000 });
  });

  test("buttons mark a place in the code and a dialog holds a pane", async ({ page }) => {
    await page.goto("/linked/");
    await ready(page, "#linked-code");
    const premises = page.getByRole("button", { name: "Mark the premises" });
    await premises.click();
    await expect(premises).toHaveAttribute("aria-pressed", "true");
    await page.getByRole("button", { name: "Open the drawing" }).click();
    await expect(page.locator("#drawing")).toBeVisible();
    await page.getByRole("button", { name: "Close", exact: true }).click();
    await expect(page.locator("#drawing")).toBeHidden();
  });
});

test.describe("notebook", () => {
  test("a later cell sees what an earlier cell defined", async ({ page }) => {
    await page.goto("/notebook/");
    await ready(page, "#nb-1");
    await ready(page, "#nb-2");
    await page.locator("#nb .cell").first().getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator("#nb .cell").first()).toContainText("cube(3): 27", {
      timeout: 90_000,
    });
    await page.locator("#nb .cell").nth(1).getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator("#nb .cell").nth(1)).toContainText("512", { timeout: 90_000 });
  });
});

test.describe("build time", () => {
  test("outputs are in the page before the engine is downloaded", async ({ page }) => {
    const engine: string[] = [];
    page.on("request", (request) => {
      if (request.url().includes("/paidia/") && request.url().includes("/blobs/"))
        engine.push(request.url());
    });
    await page.goto("/build-time/");
    await expect(page.locator("#pre-js")).toContainText("1 < 2 < 3", { timeout: 30_000 });
    await expect(page.locator("#pre-lua")).toContainText("9", { timeout: 30_000 });
    await expect(page.locator("#pre-sql")).toContainText("42", { timeout: 30_000 });
    expect(engine, "engine files fetched before any Run").toEqual([]);
  });
});

test.describe("exercises", () => {
  test("hidden tests fail a stub, and edits are kept across a reload", async ({ page }) => {
    await page.goto("/exercises/");
    const exercise = await ready(page, "#fact");
    await page.locator("#exercise").getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator("#exercise")).toContainText(/Failed|fail/i, { timeout: 120_000 });
    await exercise.call("insertText", "(* kept *)\n");
    await page.waitForTimeout(1500);
    await page.reload();
    await ready(page, "#fact");
    await expect(page.locator("#fact")).toContainText("(* kept *)");
  });

  test("the toolbar has a Vim keys checkbox", async ({ page }) => {
    await page.goto("/exercises/");
    await ready(page, "#fact");
    await expect(page.locator("#fact").getByLabel("Vim keys")).toBeVisible();
  });
});

test.describe("frameworks", () => {
  test("the three ways each draw a playground", async ({ page }) => {
    await page.goto("/frameworks/");
    await expect(page.locator("#html paidia-playground")).toHaveCount(1);
    await expect(page.locator("#markdown paidia-playground")).toHaveCount(1);
    // A playground loads when it is near the viewport.
    await page.locator("#solid paidia-playground").scrollIntoViewIfNeeded();
    await expect(page.locator("#solid").getByRole("button", { name: /^Run/ })).toBeVisible();
  });

  test("the Markdown fence runs Python", async ({ page }) => {
    await page.goto("/frameworks/");
    const fence = await ready(page, "#markdown paidia-playground");
    const run = await fence.run("run");
    expect(JSON.stringify(run.items)).toContain("165");
  });
});

test.describe("safety", () => {
  test("every attempt to escape is blocked", async ({ page }) => {
    await page.goto("/safety/");
    const probe = await ready(page, "#probe");
    const run = await probe.run("run");
    const text = JSON.stringify(run.items);
    expect(text).toContain("blocked");
    expect(text).not.toContain("reachable");
  });

  test("a run that never ends is stopped", async ({ page }) => {
    await page.goto("/safety/");
    await ready(page, "#forever");
    await page.locator("#timeout").getByRole("button", { name: /^Run/ }).click();
    await expect(page.locator("#timeout .pg-output")).toContainText(/time|stopped/i, {
      timeout: 30_000,
    });
  });
});

test.describe("any width", () => {
  test("the buttons set the frame's width, and the width is announced", async ({ page }) => {
    await page.goto("/any-width/");
    await ready(page, "#resizable paidia-playground");
    const group = page.getByRole("group", { name: "Width of the frame" });
    await group.getByRole("button", { name: "280" }).click();
    await expect(group.getByRole("button", { name: "280" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(group.getByRole("button", { name: "Full" })).toHaveAttribute(
      "aria-pressed",
      "false",
    );
    await expect(page.locator("#frame-width")).toHaveText("280");
    expect((await page.locator("#resizable").boundingBox())?.width).toBeCloseTo(280, 0);
    await group.getByRole("button", { name: "375" }).click();
    await expect(page.locator("#frame-width")).toHaveText("375");
  });
});

test.describe("styling", () => {
  test("a look applies, shows its CSS, and the playground keeps running", async ({ page }) => {
    await page.goto("/styling/");
    await ready(page, "#styled");
    const group = page.getByRole("group", { name: "Look" });
    const code = page.locator("#look-code");
    await expect(code).toContainText("Nothing");
    await group.getByRole("button", { name: "Terminal" }).click();
    await expect(group.getByRole("button", { name: "Terminal" })).toHaveAttribute(
      "aria-pressed",
      "true",
    );
    await expect(code).toContainText("--pg-accent: #7cff7c");
    const bg = await page
      .locator("#styled")
      .evaluate((el) => getComputedStyle(el).getPropertyValue("--pg-bg").trim());
    expect(bg).toBe("#0c0c0c");
    await group.getByRole("button", { name: "From nothing" }).click();
    await expect(page.locator("#styled")).toHaveAttribute("unstyled", "");
    await group.getByRole("button", { name: "Default" }).click();
    await expect(page.locator("#styled")).not.toHaveAttribute("unstyled", "");
  });
});

test.describe("home", () => {
  test("the HTML under the hero is the hero's markup, and Copy copies it", async ({
    page,
    context,
  }) => {
    await context.grantPermissions(["clipboard-read", "clipboard-write"]).catch(() => undefined);
    await page.goto("/");
    await page.waitForLoadState("networkidle");
    const block = page.locator(".hero pre.src");
    await expect(block).toContainText('<paidia-playground language="lua"');
    await expect(block).toContainText('print("Hello from " .. _VERSION)');
    const copy = page.locator(".hero").getByRole("button", { name: "Copy" });
    await copy.press("Enter");
    await expect(page.locator(".hero button.copy")).toHaveText("Copied");
  });

  test("the demos and the languages are in named groups, and a language opens its example", async ({
    page,
  }) => {
    await page.goto("/");
    for (const name of ["On a page", "Outputs", "Teaching", "Trust"])
      await expect(page.getByRole("heading", { name, exact: true })).toBeVisible();
    for (const name of [
      "General purpose",
      "Functional",
      "Proofs and logic",
      "Data and typesetting",
    ])
      await expect(
        page.getByRole("heading", {
          name: name.replace("Proofs and logic", "Proof assistants and logics"),
          exact: true,
        }),
      ).toBeVisible();
    await page.locator(".names").getByRole("link", { name: "Lua", exact: true }).click();
    await expect(page).toHaveURL(/language=lua/);
    await expect(
      page.locator("#switch").getByRole("button", { name: "Lua", exact: true }),
    ).toHaveAttribute("aria-pressed", "true");
  });
});

test.describe("new demos", () => {
  test("the template runs beside its own files", async ({ page }) => {
    await page.goto("/bring-your-language/");
    await expect(
      page.getByRole("heading", { name: "templates/typescript/source.json" }),
    ).toBeVisible();
    await page.getByText("Show the file").first().click();
    await expect(page.locator(".file[open] pre.src").first()).toContainText(
      '"id": "lambda-template"',
    );
    const run = await (await ready(page, "#running paidia-playground")).run("run");
    expect(JSON.stringify(run.items)).toContain("λx. x");
  });

  test("the editor's server reports the planted error", async ({ page }) => {
    await page.goto("/editor-knows/");
    const editor = await ready(page, "#diagnostics paidia-playground");
    await editor.call("focus");
    await expect
      .poll(async () => (await editor.diagnostics()).length, { timeout: 60_000 })
      .toBeGreaterThan(0);
  });

  test("Rocq steps through the proof, and a name in a goal has its detail", async ({ page }) => {
    test.setTimeout(300_000);
    await page.goto("/editor-knows/");
    await ready(page, "#proof paidia-playground");
    const proof = page.locator("#proof paidia-playground");
    const step = proof.getByRole("button", { name: "Step", exact: true });
    const checked = proof.locator(".cm-line .pg-checked");
    await step.click();
    await expect(checked.last()).toHaveText(/^Lemma and_swap/, { timeout: 240_000 });
    await step.click();
    await expect(checked.last()).toHaveText("Proof.");
    await step.click();
    await expect(checked.last()).toHaveText("intros A B [a b].");
    const goals = proof.locator(".pg-item-goals");
    await expect(goals).toContainText("B /\\ A");
    await proof
      .getByRole("group", { name: "Terms with details" })
      .first()
      .getByRole("button", { name: "A", exact: true })
      .first()
      .click();
    await expect(proof.locator(".pg-item-goals + .pg-tag-detail")).toContainText("Prop");
  });
});

test.describe("docs and agents", () => {
  test("the docs are rendered with links to this site", async ({ page }) => {
    await page.goto("/docs/guide/");
    await expect(page.locator("h1")).toHaveCount(1);
    await expect(page.locator(".doc pre.code").first()).toBeVisible();
    await page.goto("/docs/overview/");
    await expect(page.locator(".doc a[href='/docs/elements/']").first()).toBeVisible();
    await expect(page.locator(".doc a[href*='github.com']").first()).toBeVisible();
  });

  test("llms.txt and a Markdown copy are served", async ({ request }) => {
    const index = await request.get("/llms.txt");
    expect(index.ok()).toBe(true);
    expect(await index.text()).toMatch(/^# Paidia/);
    const copy = await request.get("/docs/guide.md");
    expect(copy.ok()).toBe(true);
    expect(await copy.text()).toContain("#");
  });
});

test.describe("pages", () => {
  test("the footer states the hosting", async ({ page }) => {
    await page.goto("/");
    await expect(page.locator("footer")).toContainText(
      "GitHub Pages, which cannot send custom headers",
    );
    await page.goto("/about/");
    await expect(page.locator("main")).toContainText("frame-ancestors");
  });

  test("an unknown path shows the 404 page", async ({ page }) => {
    // Pages serves /404.html for a path the site does not have.
    await page.goto("/404.html");
    await expect(page.locator("h1")).toHaveText("Page not found");
  });
});

test.describe("one copy of Paidia", () => {
  // A page loads the elements once: by the layout's script tag, or in its bundle (an island's
  // @paidia/solid, a page script), never both. A second copy does not start (`two-copies`).
  for (const path of ["/", ...DEMOS.map((demo) => `/${demo.slug}/`)]) {
    test(`${path} runs one copy`, async ({ page }) => {
      test.setTimeout(120_000);
      const errors: string[] = [];
      page.on("console", (message) => {
        // A second copy also warns, when it finds the elements defined by the first.
        if (message.type() === "error" || message.text().startsWith("paidia:"))
          errors.push(message.text());
      });
      page.on("pageerror", (error) => errors.push(error.message));
      await page.goto(path);
      // An island makes its playgrounds once it has loaded: its fallback is gone then.
      await expect(page.locator(".pending")).toHaveCount(0);
      const failed = await page.evaluate(async () => {
        const out: string[] = [];
        // The layout's script may define the element after the load event.
        await customElements.whenDefined("paidia-playground");
        for (const el of document.querySelectorAll("paidia-playground")) {
          const model = await (el as unknown as { ready: Promise<Playground> }).ready;
          while (model.state.package === "loading") await new Promise((r) => setTimeout(r, 50));
          if (model.state.error) out.push(`${el.id}: ${model.state.error.code}`);
        }
        return out;
      });
      expect(failed, "playgrounds that failed").toEqual([]);
      expect(errors, "errors in the console, and a second copy's warning").toEqual([]);
    });
  }
});
