// The documents of /docs/ against the framework's sources: nothing of them is lost by cutting and
// joining, and every link leads somewhere.
import { existsSync, readdirSync } from "node:fs";
import { expect, test } from "vitest";
import { chaptersIn, markdownOf, render, taken } from "./docs";
import { DOCS, ELSEWHERE, NOT_FOR_USERS, RENAMED } from "./docs-list";
import { EXAMPLES } from "./examples";
import { REDIRECTS } from "./redirects";

const html = new Map(
  DOCS.map((doc) => [
    doc.slug,
    render(doc)
      .blocks.map((block) => (block.kind === "html" ? block.html : ""))
      .join(""),
  ]),
);
const page = (slug: string) => html.get(slug) ?? "";

/** What is wrong with a link of this site to a document, an example or a part of a document. */
function problem(link: string, here = ""): string | undefined {
  const [path = "", id] = link.split("#");
  const [, section, slug = here] = path.split("/");
  if (section === "examples" && slug)
    return EXAMPLES.some((example) => example.slug === slug) ? undefined : "no such example";
  if (section !== "docs" && path !== "") return undefined;
  if (slug === "") return undefined;
  const name = slug.replace(/\.md$/, "");
  if (!html.has(name)) return "no such document";
  return id === undefined || page(name).includes(`id="${id}"`) ? undefined : "no such heading";
}

test("every chapter of a document for users is on one page", () => {
  const files = readdirSync(".cache/framework/docs")
    .filter((name) => name.endsWith(".md"))
    .map((name) => `docs/${name}`);
  const sources = DOCS.flatMap(({ from }) => from);
  const held = new Set(sources.flatMap(taken));
  const lost = files
    .filter((file) => !NOT_FOR_USERS.includes(file) && file !== "docs/examples.md")
    .flatMap((file) =>
      chaptersIn(file)
        .filter((chapter) => !held.has(chapter) && chapter.text !== "")
        // An introduction that got a heading is a chapter of its own.
        .filter(({ title }) => title || !sources.some((s) => s.file === file && "intro" in s))
        .map(({ title }) => (title ? `${file}#${title}` : file)),
    )
    .filter((place) => !(place in ELSEWHERE));
  expect(lost).toEqual([]);
  expect(NOT_FOR_USERS.filter((file) => !files.includes(file))).toEqual([]);
});

test("every link of a document leads to a heading or a page that is there", () => {
  const wrong = [...html].flatMap(([slug, text]) =>
    [...text.matchAll(/href="([/#][^"]*)"/g)].flatMap(([, link = ""]) => {
      const found = problem(link, slug);
      return found ? [`${slug}: ${link}: ${found}`] : [];
    }),
  );
  expect(wrong).toEqual([]);
});

test("every link of the site's own pages to a document leads somewhere", () => {
  const texts = import.meta.glob<string>(["../**/*.{astro,ts,tsx,md}", "!../**/*.test.ts"], {
    eager: true,
    query: "?raw",
    import: "default",
  });
  const wrong = Object.entries(texts).flatMap(([file, text]) =>
    [...text.matchAll(/["(](\/docs\/[\w-]+(?:\/|\.md)(?:#[\w-]+)?)["?)]/g)].flatMap(
      ([, link = ""]) => {
        const found = link in REDIRECTS ? undefined : problem(link);
        return found ? [`${file}: ${link}: ${found}`] : [];
      },
    ),
  );
  expect(wrong).toEqual([]);
});

test("a link between documents leads to the page that holds the chapter now", () => {
  // "[sites.md](sites.md#install)": the text is the page's title, not the file's name.
  expect(page("generators")).toContain(
    '<a href="/docs/first-playground/#install">First playground</a>',
  );
  // A chapter with the page's own title is the page, whatever stands before it here.
  expect(page("fences")).toContain('<a href="/docs/editor/">The editor</a>');
  // A document for whoever works on the framework is in its repository alone.
  expect(page("editor")).toContain(
    "https://github.com/paidia-dev/paidia/blob/main/docs/modules.md",
  );
});

test("headings go down one level at a time, and none stands twice on a page", () => {
  for (const [slug, text] of html) {
    const headings = [...text.matchAll(/<h([1-6]) id="([^"]*)"/g)];
    let depth = 1;
    for (const [, level, id] of headings) {
      expect(Number(level), `${slug}#${id}`).toBeLessThanOrEqual(depth + 1);
      depth = Number(level);
    }
    const ids = headings.map(([, , id]) => id);
    expect(new Set(ids).size, slug).toBe(ids.length);
  }
});

test("a document's Markdown stands alone: its title, its summary, links with the whole address", () => {
  for (const doc of DOCS) {
    const text = markdownOf(doc);
    expect(text.startsWith(`# ${doc.title}\n\n${doc.summary}\n\n`)).toBe(true);
    // Outside of code, no link is relative but those within the page.
    const prose = text.replace(/^( *)(`{3,})[\s\S]*?^\1\2$/gm, "").replace(/`[^`\n]*`/g, "");
    const relative = [...prose.matchAll(/\]\((?!https?:|#|mailto:)([^)\s]*)\)/g)].map(
      ([, url]) => url,
    );
    expect(relative, doc.slug).toEqual([]);
  }
});

test("the documents that the site had before lead to those that say the same", () => {
  for (const [slug, places] of Object.entries(RENAMED)) {
    expect(html.has(slug), slug).toBe(false);
    expect(REDIRECTS, slug).toHaveProperty([`/docs/${slug}/`]);
    for (const place of places)
      expect(html.has(place) || existsSync(`.cache/framework/${place}`), place).toBe(true);
  }
});
