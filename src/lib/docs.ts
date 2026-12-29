/**
 * The documents of /docs/: read from the framework's sources (`.cache/framework`, the flake input)
 * and from src/content/ when the site is built, cut into chapters, joined as lib/docs-list.ts says,
 * and written as HTML for people and as Markdown for agents. A link between documents leads to the
 * page that now holds the chapter, any other path of the framework's repository to GitHub. A link
 * to a heading or a file that does not exist fails the build.
 */
import { existsSync, readFileSync } from "node:fs";
import { join } from "node:path";
import {
  type HastNode,
  hastToHtml,
  type MdastNode,
  markdownToHast,
  markdownToMdast,
} from "satteri";
import { bundledLanguagesInfo } from "shiki";
import { DOCS, type Doc, ELSEWHERE, NOT_FOR_USERS, type Source } from "./docs-list";
import { MENDS, type Mend } from "./docs-mends";
import { iconBody } from "./icons";
import { FRAMEWORK_REPO, SITE } from "./site";

const FRAMEWORK = join(process.cwd(), ".cache/framework");

/* Reading and cutting. */

interface Chapter {
  /** The heading as it is written, "`allow` and `defaults`"; empty for what stands before the first. */
  title: string;
  text: string;
  /** The names that GitHub gives its headings, in order: what the documents' own links use. */
  anchors: readonly string[];
}

const plain = (node: MdastNode | HastNode): string =>
  "children" in node
    ? node.children.map((child) => plain(child as MdastNode)).join("")
    : "value" in node && typeof node.value === "string"
      ? node.value
      : "";

const spanOf = (node: { position?: MdastNode["position"] }): [start: number, end: number] => [
  node.position?.start.offset ?? 0,
  node.position?.end.offset ?? 0,
];

/** Names for headings as GitHub makes them; the second of the same words gets `-1`. */
function namer(): (words: string) => string {
  const seen = new Map<string, number>();
  return (words) => {
    const name = words
      .toLowerCase()
      .replace(/[^\p{L}\p{M}\p{N}\p{Pc}\- ]/gu, "")
      .replace(/ /g, "-");
    const count = seen.get(name) ?? 0;
    seen.set(name, count + 1);
    return count === 0 ? name : `${name}-${count}`;
  };
}

const headingsOf = (text: string) =>
  markdownToMdast(text).children.filter((node) => node.type === "heading");

const pattern = (words: string) =>
  words
    .trim()
    .split(/\s+/)
    .map((word) => word.replace(/[.*+?^${}()|[\]\\]/g, "\\$&"))
    .join("\\s+");

function mended(text: string, mends: readonly Mend[], used: Set<Mend>): string {
  let result = text;
  for (const mend of mends) {
    // A heading is matched as a whole line, so that "## Input" is not the start of "### Input fields".
    const start = mend.from.startsWith("#") ? `^${pattern(mend.from)}` : pattern(mend.from);
    const end = mend.through ? `[\\s\\S]*?${pattern(mend.through)}` : "";
    const line = start.startsWith("^") && !mend.through ? "$" : "";
    const found = [...result.matchAll(new RegExp(start + end + line, "gm"))];
    if (found.length === 0) continue;
    if (found.length > 1 || used.has(mend)) throw new Error(`more than once: ${mend.from}`);
    used.add(mend);
    result = result.replace(found[0]?.[0] ?? "", () => mend.to);
  }
  return result;
}

/** `[cli.md](cli.md), "Its heading"`, as printed documents say it, as a link to that heading. */
const linked = (text: string) =>
  text.replace(
    /\[[\w-]+\.md\]\(([\w-]+\.md)\), "([^"\n]+)"/g,
    (_, file: string, title: string) => `[${title}](${file}#${namer()(title)})`,
  );

const files = new Map<string, readonly Chapter[]>();

/** A file's chapters; the first is what stands before the first heading, without the file's title. */
export function chaptersIn(file: string): readonly Chapter[] {
  const known = files.get(file);
  if (known) return known;
  const text = linked(
    readFileSync(join(file.startsWith("src/") ? process.cwd() : FRAMEWORK, file), "utf8"),
  );
  const name = namer();
  const headings = headingsOf(text).map((node) => ({
    depth: node.depth,
    span: spanOf(node),
    anchor: name(plain(node)),
  }));
  const title = headings.find(({ depth }) => depth === 1);
  const starts = headings.filter(({ depth }) => depth === 2);
  const used = new Set<Mend>();
  const mends = MENDS[file] ?? [];
  const cut = (heading: (typeof headings)[number] | undefined, from: number, to: number) => {
    const inside = headings.filter(({ span }) => span[0] >= from && span[0] < to);
    const chapter = {
      title: heading ? text.slice(...heading.span).replace(/^#+\s+/, "") : "",
      text: mended(text.slice(from, to), mends, used).trim(),
      anchors: inside.map(({ anchor }) => anchor),
    };
    if (headingsOf(chapter.text).length !== inside.length)
      throw new Error(`${file}, "${chapter.title}": a mend added or took a heading`);
    return chapter;
  };
  const chapters = [
    cut(undefined, title?.span[1] ?? 0, starts[0]?.span[0] ?? text.length),
    ...starts.map((heading, n) =>
      cut(heading, heading.span[0], starts[n + 1]?.span[0] ?? text.length),
    ),
  ];
  const unused = mends.find((mend) => !used.has(mend));
  if (unused) throw new Error(`${file} has no "${unused.from}" (lib/docs-mends.ts)`);
  files.set(file, chapters);
  return chapters;
}

/** The chapters that a source takes, in its order. */
export function taken({ file, chapters, without, intro }: Source): Chapter[] {
  const all = chaptersIn(file);
  const named = (title: string) => {
    const chapter = all.find((entry) => entry.title === title);
    if (!chapter) throw new Error(`${file} has no chapter "${title}"`);
    return chapter;
  };
  if (chapters) return chapters.map(named);
  const left = without?.map(named) ?? [];
  const [start, ...rest] = all.filter((chapter) => !left.includes(chapter));
  if (!start || intro === false || start.text === "") return rest;
  if (intro === undefined) return [start, ...rest];
  const text = `## ${intro}\n\n${start.text}`;
  return [{ title: intro, text, anchors: ["", ...start.anchors] }, ...rest];
}

/* Joining. */

interface Heading {
  id: string;
  /** 2 to 6: one more than the heading it stands under. */
  depth: number;
}

interface Piece {
  file: string;
  chapter: Chapter;
  headings: readonly Heading[];
  /** Its heading says what the page's title says, and is left out. */
  untitled: boolean;
}

interface Place {
  doc: Doc;
  /** The heading's id; empty for the page's start. */
  id: string;
}

const pages = new Map<Doc, readonly Piece[]>();
/** Where each heading of each file is now, by `<file>#<GitHub's name>`. */
const places = new Map<string, Place>();
/** The page that begins with the file itself, by file. */
const starts = new Map<string, Place>();

function joined(doc: Doc): readonly Piece[] {
  const name = namer();
  const above: number[] = [];
  const parts = doc.from.flatMap((source) =>
    taken(source).map((chapter) => ({ file: source.file, chapter })),
  );
  const pieces = parts.map(({ file, chapter }): Piece => {
    const untitled = parts.length === 1 && chapter.title !== "";
    const headings = headingsOf(chapter.text).map((node, n): Heading => {
      const anchor = chapter.anchors[n];
      if (untitled && n === 0) {
        places.set(`${file}#${anchor}`, { doc, id: "" });
        return { id: "", depth: 2 };
      }
      while ((above.at(-1) ?? 0) >= node.depth) above.pop();
      above.push(node.depth);
      const id = name(plain(node));
      if (anchor) {
        if (places.has(`${file}#${anchor}`)) throw new Error(`${file}#${anchor} is on two pages`);
        // The chapter "Exercises" is the page "Exercises", with what this site puts before it.
        const whole = n === 0 && chapter.title === doc.title;
        places.set(`${file}#${anchor}`, { doc, id: whole ? "" : id });
      }
      return { id, depth: above.length + 1 };
    });
    return { file, chapter, headings, untitled };
  });
  for (const { file, chapters } of doc.from)
    if (!chapters && !starts.has(file)) starts.set(file, { doc, id: "" });
  return pieces;
}

function piecesOf(doc: Doc): readonly Piece[] {
  if (pages.size === 0) for (const entry of DOCS) pages.set(entry, joined(entry));
  const pieces = pages.get(doc);
  if (!pieces) throw new Error(`no document ${doc.slug}`);
  return pieces;
}

/** A file or, with a slash at its end, a directory of the framework's repository. */
export const onGitHub = (path: string) =>
  `${FRAMEWORK_REPO}/${path.endsWith("/") ? "tree" : "blob"}/main/${path.replace(/\/$/, "")}`;

/** The address of a page of this site; `absolute` for agents, who get a document as Markdown. */
const addressOf = (path: string, absolute: boolean) =>
  absolute ? SITE + path.replace(/^(\/docs\/[\w-]+)\/(?=#|$)/, "$1.md") : path;

/** `docs/x.md` and `../README.md` give `README.md`. */
function resolve(file: string, target: string): string {
  const parts = file.split("/").slice(0, -1);
  for (const part of target.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== ".") parts.push(part);
  }
  return parts.join("/");
}

interface Target {
  href: string;
  /** What to call it where the text of the link is the file's name. */
  name?: string;
}

function target(url: string, file: string, doc: Doc, absolute: boolean): Target {
  if (/^[a-z][a-z0-9+.-]*:/i.test(url)) return { href: url };
  if (url.startsWith("/")) return { href: addressOf(url, absolute) };
  const [path = "", anchor = ""] = url.split("#");
  const other = path === "" ? file : resolve(file, path);
  const place = anchor ? places.get(`${other}#${anchor}`) : starts.get(other);
  if (place) {
    const here = place.doc === doc && place.id !== "";
    const page = here ? "" : addressOf(`/docs/${place.doc.slug}/`, absolute);
    const heading = here && headingWords(place);
    return { href: page + (place.id && `#${place.id}`), name: heading || place.doc.title };
  }
  const chapter =
    anchor && existsSync(join(FRAMEWORK, other)) && other.endsWith(".md")
      ? chaptersIn(other).find(({ anchors }) => anchors.includes(anchor))
      : undefined;
  const elsewhere =
    ELSEWHERE[`${other}#${anchor}`] ??
    ELSEWHERE[`${other}#${chapter?.title}`] ??
    (anchor ? undefined : ELSEWHERE[other]);
  if (elsewhere?.startsWith("https:")) return { href: elsewhere };
  if (elsewhere) {
    const name = DOCS.find(({ slug }) => elsewhere === `/docs/${slug}/`)?.title;
    return { href: addressOf(elsewhere, absolute), ...(name && { name }) };
  }
  if (anchor && !chapter) throw new Error(`${file}: ${url} names a heading that is not there`);
  if (anchor && !NOT_FOR_USERS.includes(other))
    throw new Error(`${file}: ${url} is on no page (lib/docs-list.ts)`);
  if (!existsSync(join(FRAMEWORK, other))) throw new Error(`${file}: ${url} is not there`);
  return { href: onGitHub(other) + (anchor && `#${anchor}`) };
}

function headingWords({ doc, id }: Place): string {
  for (const { chapter, headings } of piecesOf(doc)) {
    const n = headings.findIndex((heading) => heading.id === id);
    const node = headingsOf(chapter.text)[n];
    if (node) return plain(node);
  }
  return "";
}

const linksIn = (node: MdastNode): Extract<MdastNode, { type: "link" }>[] => [
  ...(node.type === "link" ? [node] : []),
  ...("children" in node ? node.children.flatMap((child) => linksIn(child)) : []),
];

const comment = (node: MdastNode) => node.type === "html" && node.value.startsWith("<!--");

/** The Markdown of a document's text: its chapters in one, their headings in order, their links set. */
function bodyOf(doc: Doc, absolute: boolean): string {
  return piecesOf(doc)
    .map(({ file, chapter, headings, untitled }) => {
      const { text } = chapter;
      const root = markdownToMdast(text);
      const edits: [start: number, end: number, words: string][] = [];
      let n = 0;
      for (const node of root.children) {
        const [start, end] = spanOf(node);
        if (comment(node)) edits.push([start, end, ""]);
        if (node.type !== "heading") continue;
        const depth = headings[n]?.depth ?? node.depth;
        if (n++ === 0 && untitled) edits.push([start, end, ""]);
        else edits.push([start, start + node.depth, "#".repeat(depth)]);
      }
      for (const link of linksIn(root)) {
        const [start, end] = spanOf(link);
        const { href, name } = target(link.url, file, doc, absolute);
        const old = text.slice(start, end);
        const words = old.slice(1, old.lastIndexOf("]("));
        // A file's name, and "below" for what is on another page now, say nothing here.
        const renamed =
          /^`?(?:[\w-]+\/)*[\w-]+\.md`?$/.test(words) ||
          (/^(above|below)$/.test(words) && !href.startsWith("#"));
        edits.push([start, end, `[${(renamed && name) || words}](${href})`]);
      }
      return edits
        .filter(([start]) => !(untitled && start > 0 && start < (edits[0]?.[1] ?? 0)))
        .sort(([a], [b]) => b - a)
        .reduce(
          (result, [start, end, words]) => result.slice(0, start) + words + result.slice(end),
          text,
        )
        .trim();
    })
    .join("\n\n")
    .replace(/\n{3,}/g, "\n\n");
}

/** A document as a Markdown file of its own, for agents: its title, what it holds, its text. */
export const markdownOf = (doc: Doc) =>
  `# ${doc.title}\n\n${doc.summary}\n\n${bodyOf(doc, true)}\n`;

/* Writing as HTML. */

/** A document's page, in order: HTML, and what a component draws. A piece of HTML can end inside a list. */
export type Block =
  | { kind: "html"; html: string }
  | { kind: "code"; code: string; language: string; file: string }
  | { kind: "tabs"; sources: readonly { name: string; language: string; code: string }[] }
  | { kind: "example"; slug: string };

export interface Contents {
  id: string;
  text: string;
  /** The headings under it. */
  under: readonly Contents[];
}

interface Entry extends Contents {
  under: Entry[];
}

export interface Rendered {
  blocks: readonly Block[];
  contents: readonly Contents[];
}

type Element = Extract<HastNode, { type: "element" }>;
type Raw = Extract<HastNode, { type: "raw" }>;

const elementsOf = (node: HastNode): Element[] =>
  "children" in node
    ? (node.children as readonly HastNode[]).filter((child) => child.type === "element")
    : [];
const raw = (value: string): Raw => ({ type: "raw", value });
const element = (
  tagName: string,
  properties: Element["properties"],
  children: Element["children"],
): Element => ({ type: "element", tagName, properties, children });

/** A code block: its text, its language, and the word after the language. */
function codeOf(pre: Element) {
  const [code] = elementsOf(pre);
  const names = code?.properties["className"];
  const language = /language-(\S+)/.exec(Array.isArray(names) ? names.join(" ") : "")?.[1] ?? "";
  const data = code?.data as { meta?: string } | undefined;
  return { code: code ? plain(code).replace(/\n$/, "") : "", language, meta: data?.meta ?? "" };
}

/** What stands above a block of code: its file's name, "Terminal", or the language. */
function named({ code, language, meta }: ReturnType<typeof codeOf>): Block {
  // The documents often name the file in a comment, the first line.
  const [, file] = /^(?:\/\/|#|\/\*|<!--) ([\w./[\]-]+\.\w+)(?: \*\/| -->)?\n/.exec(code) ?? [];
  if (file) return { kind: "code", code: code.replace(/^.*\n+/, ""), language, file };
  if (/^[\w./-]+\.\w+$/.test(meta)) return { kind: "code", code, language, file: meta };
  if (/^(sh|bash|shell|console)$/.test(language))
    return { kind: "code", code, language, file: "Terminal" };
  const known = bundledLanguagesInfo.find(
    ({ id, aliases }) => id === language || aliases?.includes(language),
  );
  const name = language || "text";
  return {
    kind: "code",
    code,
    language,
    file: known?.name ?? name.charAt(0).toUpperCase() + name.slice(1),
  };
}

/** A short name stays whole; a long one may break after a sign, and not just anywhere. */
function breakable(code: Element): Element {
  const text = plain(code);
  if (text.length <= 24) return { ...code, properties: { className: ["whole"] } };
  const parts = text.split(/(?<=[/.,_=(|:-])(?=[\w<"$])/);
  return {
    ...code,
    children: parts.flatMap((value, n) => [
      ...(n > 0 ? [element("wbr", {}, [])] : []),
      { type: "text" as const, value },
    ]),
  };
}

/** A number and its unit stay on one line. */
const unbroken = (text: string) =>
  text.replace(/(\d) (?=(?:[KMG]i?B|kB|ms|s|px|rem|em|%)(?!\w))/g, "$1\u00a0");

const ROLES: Readonly<Record<string, string>> = {
  table: "table",
  thead: "rowgroup",
  tbody: "rowgroup",
  tr: "row",
  th: "columnheader",
  td: "cell",
};

/**
 * A table in a box of its own, which scrolls. One of two columns becomes a list on a phone, and
 * keeps its meaning there by its roles; without words in its head, its first column names the rows.
 */
function table(node: Element, near: string): Element {
  const [head, ...bodies] = elementsOf(node);
  const heads = elementsOf(elementsOf(head ?? node)[0] ?? node);
  const pairs = heads.length === 2;
  const headless = heads.every((cell) => plain(cell).trim() === "");
  const cell = (part: Element, n: number): Element => {
    const { style } = part.properties;
    const names = headless && n === 0;
    const right = typeof style === "string" && style.includes("right");
    return element(
      names ? "th" : part.tagName,
      {
        ...(pairs && { role: names ? "rowheader" : (ROLES[part.tagName] ?? "") }),
        ...(names ? { scope: "row" } : part.tagName === "th" && { scope: "col" }),
        ...(right && { className: ["num"] }),
      },
      part.children,
    );
  };
  const rows = (part: Element): Element =>
    element(
      part.tagName,
      pairs ? { role: ROLES[part.tagName] ?? "" } : {},
      elementsOf(part).map(part.tagName === "tr" ? cell : rows),
    );
  const drawn = rows(element("table", {}, headless || !head ? bodies : [head, ...bodies]));
  if (pairs) {
    const firsts = bodies.flatMap(elementsOf).map((row) => plain(elementsOf(row)[0] ?? row).length);
    const names = Math.max(...firsts) <= 28;
    return element(
      "div",
      { className: ["table-box", headless ? "list" : "pairs", ...(names ? ["names"] : [])] },
      [drawn],
    );
  }
  return element(
    "div",
    {
      className: ["table-box", heads.length > 3 ? "wide" : "three"],
      role: "group",
      ariaLabel: near ? `Table: ${near}` : "Table",
      tabIndex: 0,
    },
    [drawn],
  );
}

/** The document as blocks, with the list of its headings. */
export function render(doc: Doc): Rendered {
  const ids = piecesOf(doc).flatMap(({ headings }) => headings.filter(({ id }) => id !== ""));
  const contents: Entry[] = [];
  const drawn: Block[] = [];
  let near = "";
  const draw = (block: Block): Raw => raw(`<!--block ${drawn.push(block) - 1}-->`);

  const heading = (node: Element): Element => {
    const { id = "", depth = 2 } = ids.shift() ?? {};
    near = plain(node);
    const parent = contents.at(-1);
    // Under "<paidia-output>", "Events of <paidia-output>" is "Events".
    const entry = { id, text: near.replace(` of ${parent?.text}`, ""), under: [] };
    if (depth === 2) contents.push(entry);
    else if (depth === 3) parent?.under.push(entry);
    else if (depth === 4) parent?.under.at(-1)?.under.push(entry);
    const link = element("a", { href: `#${id}` }, node.children);
    return element(`h${depth}`, { id }, [link]);
  };

  const all = (nodes: readonly HastNode[], top = false): HastNode[] => {
    const result: HastNode[] = [];
    for (let n = 0; n < nodes.length; n++) {
      const node = nodes[n];
      if (!node) continue;
      if (node.type === "raw") {
        // Tags in the documents' text are words about tags.
        if (!node.value.startsWith("<!--")) result.push({ type: "text", value: node.value });
        continue;
      }
      if (node.type !== "element") {
        result.push(node.type === "text" ? { ...node, value: unbroken(node.value) } : node);
        continue;
      }
      const [only, more] = elementsOf(node);
      if (/^h[1-6]$/.test(node.tagName)) result.push(heading(node));
      else if (node.tagName === "table") result.push(table(whole(node), near));
      else if (node.tagName === "code") result.push(breakable(node));
      else if (node.tagName === "pre") {
        const group = [codeOf(node)];
        while (/^\[.+\]$/.test(group[0]?.meta ?? "")) {
          const next = nodes.slice(n + 1).findIndex((other) => other.type === "element");
          const other = nodes[n + 1 + next];
          if (next < 0 || other?.type !== "element" || other.tagName !== "pre") break;
          const code = codeOf(other);
          if (!/^\[.+\]$/.test(code.meta)) break;
          group.push(code);
          n += next + 1;
        }
        const [first] = group;
        if (group.length === 1 && first) result.push(draw(named(first)));
        else
          result.push(
            draw({
              kind: "tabs",
              sources: group.map(({ code, language, meta }) => ({
                name: meta.slice(1, -1),
                language,
                code,
              })),
            }),
          );
      } else if (node.tagName === "blockquote") {
        const text = hastToHtml(all(node.children)).replace(/\[!NOTE\]\s*/, "");
        result.push(
          raw(
            `<div class="note"><svg class="icon" viewBox="0 0 24 24" aria-hidden="true">${iconBody("info")}</svg><div>${text}</div></div>`,
          ),
        );
      } else if (
        top &&
        node.tagName === "p" &&
        !more &&
        only &&
        plain(only) === plain(node) &&
        /^\/examples\/[\w-]+\/$/.test(String(only.properties["href"] ?? ""))
      ) {
        const slug = String(only.properties["href"]).split("/")[2] ?? "";
        result.push(draw({ kind: "example", slug }));
      } else if (only?.tagName === "input") {
        // A box of a checklist is named by the words beside it.
        const words = element("span", {}, whole(node).children.slice(1) as Element["children"]);
        result.push(element(node.tagName, node.properties, [element("label", {}, [only, words])]));
      } else result.push(whole(node));
    }
    return result;
  };
  const whole = (node: Element): Element => ({
    ...node,
    children: all(node.children) as Element["children"],
  });

  const root = markdownToHast(bodyOf(doc, false));
  const html = hastToHtml(all("children" in root ? root.children : [], true));
  const blocks = html.split(/<!--block (\d+)-->/).flatMap((part, n): Block[] => {
    const block = n % 2 ? drawn[Number(part)] : undefined;
    if (block) return [block];
    return part.trim() ? [{ kind: "html", html: part }] : [];
  });
  return { blocks, contents };
}
