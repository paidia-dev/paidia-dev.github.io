// The framework's documentation, read from its source (`.cache/framework`, the
// flake input) at build time: rendered to HTML for people and served as
// Markdown for agents. Links between the documents point at this site; other
// paths in the repository point at GitHub. Code blocks are highlighted into
// classes (`styles/docs.css`), never into `style` attributes, which the page's
// policy forbids.
import { readFileSync } from "node:fs";
import { pathToFileURL } from "node:url";
import { markdownToHtml } from "satteri";
import { type BundledLanguage, codeToTokens, createCssVariablesTheme } from "shiki";
import { FRAMEWORK_REPO, SITE } from "./site";

export interface Doc {
  slug: string;
  /** The path in the framework's repository. */
  file: string;
  title: string;
  /** One sentence: who needs it and what it holds. */
  summary: string;
  /** The reader it is for, as the framework's README groups them; `reference` for lookups. */
  audience: "start" | "site" | "language" | "operator" | "contributor" | "reference";
}

/** The framework's pages for people, in the order of its README's readers' table. Left out,
 *  and linked on GitHub: the generated `modules.md` and `sizes.md`, the decisions and their
 *  index `plan.md`, and `CONTRIBUTING.md`. */
export const DOCS: readonly Doc[] = [
  {
    slug: "overview",
    file: "README.md",
    title: "Paidia",
    summary:
      "What the framework is, the smallest page with a playground, and where each reader starts.",
    audience: "start",
  },
  {
    slug: "sites",
    file: "docs/sites.md",
    title: "Paidia on a site",
    summary:
      "A site author's start: installing it, the four elements, buttons and commands, the look, security settings, and recipes by kind of site.",
    audience: "start",
  },
  {
    slug: "playgrounds",
    file: "docs/playgrounds.md",
    title: "What a playground can do",
    summary:
      "Feature by feature: the static view, the editor, hidden code, cells, exercises, input, outputs placed apart and marks.",
    audience: "site",
  },
  {
    slug: "model",
    file: "docs/model.md",
    title: "Playgrounds from a script",
    summary:
      "The model with no element, its features, language-server queries without a view, and a site's own item views, controls and features.",
    audience: "site",
  },
  {
    slug: "frameworks",
    file: "docs/frameworks.md",
    title: "Wrappers, Astro and the npm package",
    summary:
      "The components for React, Preact, Vue, Svelte, Solid and Angular, the Astro integration, the Markdown plugins, and the npm package.",
    audience: "site",
  },
  {
    slug: "building",
    file: "docs/building.md",
    title: "Building the playgrounds directory",
    summary:
      "Build the directory a page's playgrounds come from, with Nix or the paidia command, and outputs computed at build time.",
    audience: "site",
  },
  {
    slug: "guide",
    file: "docs/guide.md",
    title: "Adding a language",
    summary: "Make a language playable: the manifest, a grammar and a worker.",
    audience: "language",
  },
  {
    slug: "protocol",
    file: "docs/protocol.md",
    title: "The package protocol",
    summary: "The manifest, JSON-RPC and the playground methods, for implementers.",
    audience: "language",
  },
  {
    slug: "hosts",
    file: "docs/hosts.md",
    title: "Hosts",
    summary: "Serve a built directory: the headers, and what a host without them gives up.",
    audience: "operator",
  },
  {
    slug: "remote",
    file: "docs/remote.md",
    title: "Running a remote",
    summary: "Run a language's engines on a server the site operates, for browsers that cannot.",
    audience: "operator",
  },
  {
    slug: "sandbox",
    file: "docs/sandbox.md",
    title: "The sandbox",
    summary: "What a reader's program can and cannot do on a page, and the sandbox setting.",
    audience: "operator",
  },
  {
    slug: "architecture",
    file: "docs/architecture.md",
    title: "Architecture",
    summary:
      "For contributors and agents: the layers and what each may import, the walls, the tables a feature adds rows to, and how a page loads.",
    audience: "contributor",
  },
  {
    slug: "elements",
    file: "docs/elements.md",
    title: "The elements",
    summary: "The four custom elements: attributes, properties, methods, events, parts and slots.",
    audience: "reference",
  },
  {
    slug: "styling",
    file: "docs/styling.md",
    title: "Styling",
    summary:
      "The look: its tokens, theme presets and parts, the toolbar, a site's own stylesheet, and the strings in each language.",
    audience: "reference",
  },
  {
    slug: "fences",
    file: "docs/fences.md",
    title: "Fences",
    summary:
      "How a fenced code block in Markdown says it is a playground, and what a plugin writes.",
    audience: "reference",
  },
  {
    slug: "migrating",
    file: "docs/migrating.md",
    title: "Migrating",
    summary: "Every renamed or removed name of the framework, and what replaces it.",
    audience: "reference",
  },
  {
    slug: "browsers",
    file: "docs/browsers.md",
    title: "Browsers",
    summary: "What degrades in which browser, what the reader loses, and what was measured.",
    audience: "reference",
  },
];

// Relative to the project (the working directory of `astro build`), not to
// this module: the build bundles it away from src/.
const ROOT = pathToFileURL(`${process.cwd()}/.cache/framework/`);

function source(doc: Doc): string {
  return readFileSync(new URL(doc.file, ROOT), "utf8");
}

/** `docs/x.md` + `../README.md` -> `README.md`. */
function resolve(fromFile: string, target: string): string {
  const parts = fromFile.split("/").slice(0, -1);
  for (const part of target.split("/")) {
    if (part === "..") parts.pop();
    else if (part !== ".") parts.push(part);
  }
  return parts.join("/");
}

/** The Markdown of a document with its links made absolute (`absolute`) or
 *  root-relative to this site. */
export function markdownOf(doc: Doc, absolute: boolean): string {
  const base = absolute ? SITE : "";
  const text = source(doc).replace(
    /\b(src|href|srcset)="([^"]+)"/g,
    (whole, attribute: string, target: string) => {
      if (/^([a-z][a-z0-9+.-]*:|[#/])/i.test(target)) return whole;
      const resolved = resolve(doc.file, target);
      // The logos are files of this site too.
      if (resolved.startsWith("docs/logo/"))
        return `${attribute}="${base}/logo/${resolved.slice("docs/logo/".length)}"`;
      return `${attribute}="${FRAMEWORK_REPO}/raw/main/${resolved}"`;
    },
  );
  return text.replace(/\]\(([^)\s]+)\)/g, (whole, target: string) => {
    if (/^([a-z][a-z0-9+.-]*:|#)/i.test(target)) return whole;
    const [path = "", anchor] = target.split("#");
    const resolved = resolve(doc.file, path);
    const other = DOCS.find((d) => d.file === resolved);
    const hash = anchor ? `#${anchor}` : "";
    if (other) return `](${base}/docs/${other.slug}${absolute ? ".md" : "/"}${hash})`;
    const kind = resolved.endsWith("/") ? "tree" : "blob";
    return `](${FRAMEWORK_REPO}/${kind}/main/${resolved.replace(/\/$/, "")}${hash})`;
  });
}

const theme = createCssVariablesTheme({
  name: "classes",
  variablePrefix: "--shiki-",
  variableDefaults: {},
});

const CLASSES: Record<string, string> = {
  keyword: "sh-kw",
  string: "sh-str",
  "string-expression": "sh-str",
  constant: "sh-num",
  function: "sh-fn",
  parameter: "sh-var",
  comment: "sh-com",
  punctuation: "sh-pun",
  link: "sh-str",
};

const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
const unescapeHtml = (text: string) =>
  text
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&amp;/g, "&");

async function highlight(code: string, lang: string): Promise<string> {
  try {
    const { tokens } = await codeToTokens(code, { lang: lang as BundledLanguage, theme });
    return tokens
      .map((line) =>
        line
          .map((token) => {
            const name = /--shiki-token-([a-z-]+)\)/.exec(token.color ?? "")?.[1];
            const cls = name ? CLASSES[name] : undefined;
            const text = escapeHtml(token.content);
            return cls ? `<span class="${cls}">${text}</span>` : text;
          })
          .join(""),
      )
      .join("\n");
  } catch {
    return escapeHtml(code);
  }
}

const slugify = (text: string) =>
  text
    .toLowerCase()
    .replace(/<[^>]+>/g, "")
    .replace(/&[a-z]+;/g, "")
    .replace(/[^a-z0-9 -]/g, "")
    .trim()
    .replace(/ +/g, "-");

export interface Rendered {
  html: string;
  headings: { depth: number; id: string; text: string }[];
}

/** A document as HTML: headings with ids, code highlighted, tables wrapped, checklist boxes named. */
export async function render(doc: Doc): Promise<Rendered> {
  const { html: raw } = markdownToHtml(markdownOf(doc, false));
  const headings: Rendered["headings"] = [];
  let html = raw.replace(/<h([1-4])>(.*?)<\/h\1>/g, (_, depth: string, inner: string) => {
    const text = inner.replace(/<[^>]+>/g, "");
    const id = slugify(inner);
    if (depth !== "1") headings.push({ depth: Number(depth), id, text: unescapeHtml(text) });
    return `<h${depth} id="${id}">${inner}</h${depth}>`;
  });
  // The page prints the title itself, in its head.
  html = html.replace(/<h1[^>]*>.*?<\/h1>\n?/, "");
  html = html
    .replace(/<table>/g, '<div class="table-wrap" tabindex="0"><table>')
    .replace(/<\/table>/g, "</table></div>")
    // A checklist's box is named by its item's text.
    .replace(
      /<li class="task-list-item">(<input type="checkbox"[^>]*>)([\s\S]*?)<\/li>/g,
      '<li class="task-list-item"><label>$1$2</label></li>',
    );
  const blocks = [
    ...html.matchAll(/<pre><code(?: class="language-([^"]+)")?>([\s\S]*?)<\/code><\/pre>/g),
  ];
  for (const block of blocks) {
    const [whole, lang = "", body = ""] = block;
    const inner = lang ? await highlight(unescapeHtml(body), lang) : body;
    html = html.replace(whole, `<pre class="code" tabindex="0"><code>${inner}</code></pre>`);
  }
  return { html, headings };
}

/** The first `# ` heading is the page title; the page prints it as h1. */
export function titleOf(doc: Doc): string {
  return /^# (.+)$/m.exec(source(doc))?.[1] ?? doc.title;
}
