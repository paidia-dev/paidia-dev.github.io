// The examples for special places, and for languages and proofs: what their pages say to try.
import { expect, test } from "./fixtures.ts";
import { ready } from "./helpers.ts";

test("the page with no build shows the CDN's own addresses and hashes", async ({ page }) => {
  await page.goto("/examples/with-no-build/");
  const source = page.locator("[data-pane='Two languages']");
  for (const language of ["python", "sql"])
    await expect(source).toContainText(
      new RegExp(`@paidia/lang-${language}@[\\d.]+/cdn/ sha256-[\\w+/=]+`),
    );
  await expect(source).not.toContainText(/CDN_SOURCE|LANGUAGE_/);
});

test("a heavy language has its result and the size of its download", async ({ page }) => {
  await page.goto("/examples/a-heavy-language/");
  await ready(page, "#triangles");
  const triangles = page.locator("#triangles");
  await expect(triangles).toContainText("(20,21,29)");
  await expect(triangles.getByRole("button", { name: /^Run/ })).toContainText("36 MB");
});

test("an exercise speaks the language of the page around it", async ({ page }) => {
  await page.goto("/examples/in-another-language/");
  for (const [id, check, passed] of [
    ["#animal-de", "Prüfen", "Erwartet"],
    ["#animal-ja", "チェック", "期待値"],
  ] as const) {
    await ready(page, id);
    await page.locator(id).getByRole("button", { name: check }).click();
    await expect(page.locator(id)).toContainText(passed);
  }
});

test("a demo for a paper has its programs in a menu, its steps, and an output beside it that follows the code", async ({
  page,
}) => {
  await page.goto("/examples/a-demo-for-a-paper/");
  await ready(page, "#term");
  const term = page.locator("#term");
  await term.locator(".cm-content").click();
  await expect(page.locator("paidia-output")).toContainText("(λ λ 1 (1 0))");
  await term.getByRole("button", { name: /^Run/ }).click();
  await expect(term.locator("[part~=output]")).toContainText("λf. λx. f (f (f (f (f (f x)))))");
  await term.getByRole("tab", { name: "Reduction" }).click();
  await expect(term.locator("[part~=output]")).toContainText("Step 1 of");
  await term.getByRole("button", { name: /^Examples/ }).click();
  await term.getByRole("menuitem", { name: "True, false, and, not" }).click();
  await expect(term.locator(".cm-content")).not.toContainText("times two three");
});

test("the compiler's output stands beside the code and follows it", async ({ page }) => {
  await page.setViewportSize({ width: 1440, height: 900 });
  await page.goto("/examples/what-a-compiler-makes/");
  const bits = await ready(page, "#bits");
  const output = page.locator("#bits").locator("[part~=output]");
  await expect(output).toContainText("@llvm.ctpop.i32");
  await expect(output).not.toContainText("br ");
  const code = await page.locator("#bits").locator("[part~=editor]").boundingBox();
  const beside = await output.boundingBox();
  expect(beside?.x).toBeGreaterThanOrEqual((code?.x ?? 0) + (code?.width ?? 0));

  await page.locator("#bits .cm-content").click();
  await bits.setCode((await bits.code()).replace("int count", "volatile int count"));
  await expect(output).toContainText("br i1");
});

test("the proof opens on its first goal and goes on without an engine", async ({ page }) => {
  const engine: string[] = [];
  page.on("request", (request) => {
    if (request.url().includes("/paidia/blobs/")) engine.push(request.url());
  });
  await page.goto("/examples/a-proof-step-by-step/");
  await ready(page, "#commutative");
  const proof = page.locator("#commutative");
  await expect(proof).toContainText("forall n m : nat, n + m = m + n");
  const step = proof.getByRole("button", { name: "Step", exact: true });
  await step.click();
  await step.click();
  await expect(proof).toContainText("Goal 2 of 2");
  expect(engine).toEqual([]);
});

test("the recorded proof shows what Lean said at each line", async ({ page }) => {
  await page.goto("/examples/a-language-on-your-server/");
  const answer = page.getByRole("tabpanel").filter({ hasText: /Goals|Output/ });
  await expect(answer).toContainText("Goal 2 of 2");
  await page.getByRole("tab", { name: "constructor" }).click();
  await expect(answer).toContainText("q ∧ p");
  await expect(answer).not.toContainText("case left");
  await page.keyboard.press("ArrowUp");
  await expect(page.getByRole("tab", { name: "#check swap" })).toBeFocused();
  await expect(answer).toContainText("swap (p q : Prop)");
});
