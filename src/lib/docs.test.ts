// The docs loader reads the framework's source at `.cache/framework`, which the
// dev shell and the flake's npm tasks link there.
import { describe, expect, it } from "vitest";
import { DOCS, markdownOf, render } from "./docs";

describe("docs", () => {
  it("rewrites links between documents to this site", () => {
    const readme = DOCS.find((doc) => doc.slug === "overview");
    if (!readme) throw new Error("no overview");
    const local = markdownOf(readme, false);
    expect(local).toContain("](/docs/elements/");
    expect(local).not.toMatch(/\]\(docs\/[a-z]+\.md/);
    const absolute = markdownOf(readme, true);
    expect(absolute).toContain("](https://playgroundkit.github.io/docs/elements.md");
  });

  it("points other repository paths at GitHub", () => {
    for (const doc of DOCS) {
      expect(markdownOf(doc, true), doc.file).not.toMatch(/\]\((?!https?:|#|mailto:)[^)]+\)/);
    }
  });

  it("renders every document with ids on its headings and no style attribute", async () => {
    for (const doc of DOCS) {
      const { html } = await render(doc);
      expect(html, doc.file).not.toMatch(/\sstyle=/);
      expect(html, doc.file).toMatch(/<h2 id="[a-z0-9-]+"/);
    }
  });
});
