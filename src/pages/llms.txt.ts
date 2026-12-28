/**
 * /llms.txt, after llmstxt.org: what Paidia is, what to know before writing code, then the
 * documents, the examples and the languages with a line each. The framework's own llms.txt says
 * the same four things.
 */
import type { APIRoute } from "astro";
import { DOC_GROUPS } from "../lib/docs-list";
import type { ExampleContent } from "../lib/example";
import { EXAMPLES } from "../lib/examples";
import { allLanguages } from "../lib/languages";
import { FRAMEWORK_REPO, LANGUAGES_REPO, SITE } from "../lib/site";

const contents = import.meta.glob<ExampleContent>("../examples/*.ts", {
  eager: true,
  import: "default",
});
const doc = (slug: string) => `${SITE}/docs/${slug}.md`;

export const GET: APIRoute = () => {
  const languages = allLanguages();
  const lines = [
    "# Paidia",
    "",
    "> Paidia puts code playgrounds on any web page: code that the reader runs and changes in their own browser,",
    `> with no server. A page uses it through the \`<paidia-playground>\` element, a Markdown fence, or a component for`,
    `> its framework. ${languages.length} languages are ready-made, and a new one is a package of its own.`,
    "",
    "Four things to know before you write any code:",
    "",
    "- A page needs the elements' script and a playgrounds directory: the languages, the frames that their programs run",
    `  in, and the elements. The command \`paidia site\` writes it ([First playground](${doc("first-playground")})), and`,
    `  the site serves it with the headers that lie in it ([Headers for your host](${doc("hosts")})).`,
    "- Do not guess the name of an attribute, a method or an option. The elements document has them all",
    `  ([Elements and attributes](${doc("elements")})), and the command's are in [The paidia command](${doc("cli")}).`,
    "- A program runs in a sandboxed frame, and only after the reader's press. The elements make the frame.",
    "- Do not lower `sandbox` or a page's policy to make something work before you have read",
    `  [The sandbox](${doc("sandbox")}).`,
    "",
    `Each document is Markdown at its address below. The same address with \`/\` in the place of \`.md\` is the page for`,
    "people.",
    "",
    ...DOC_GROUPS.flatMap(({ title, docs }) => [
      `## Documentation: ${title}`,
      "",
      ...docs.map(({ slug, title: name, summary }) => `- [${name}](${doc(slug)}): ${summary}`),
      "",
    ]),
    "## Examples",
    "",
    "Each page has a live playground and its source to copy, in HTML and mostly in Markdown and React too.",
    "",
    ...EXAMPLES.flatMap(({ slug, title }) => {
      const content = contents[`../examples/${slug}.ts`];
      return content ? [`- [${title}](${SITE}/examples/${slug}/): ${content.description}`] : [];
    }),
    "",
    "## Languages",
    "",
    `- [Languages](${SITE}/languages/): all ${languages.length}, with the size of each and what it can do.`,
    `- [languages.md](${LANGUAGES_REPO.replace("github.com", "raw.githubusercontent.com")}/main/docs/languages.md): the same as Markdown: the id of each, whether it runs or only checks, how a test is written.`,
    "",
    "## Source",
    "",
    `- [Paidia](${FRAMEWORK_REPO}): the framework. Its llms.txt is for whoever works on the framework or makes a language.`,
    `- [languages](${LANGUAGES_REPO}): the ready-made languages.`,
    "",
    "## About",
    "",
    `- [About this site](${SITE}/about/): how it is hosted, and what that changes.`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "content-type": "text/plain; charset=utf-8" },
  });
};
