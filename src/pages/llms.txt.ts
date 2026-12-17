// /llms.txt, after llmstxt.org: what this site is, then every page worth an
// agent's time, each with a one-line description.
import type { APIRoute } from "astro";
import { DOCS } from "../lib/docs";
import { DEMOS, FRAMEWORK_REPO, LANGUAGES_REPO, SITE } from "../lib/site";

export const GET: APIRoute = () => {
  const lines = [
    "# Paidia",
    "",
    "> Code playgrounds that run in the reader's browser, as a framework (Paidia) and the ready-made language packages built on it (languages). This site shows both running and hosts the framework's documentation.",
    "",
    "## Documentation (Markdown)",
    "",
    ...DOCS.map((doc) => `- [${doc.title}](${SITE}/docs/${doc.slug}.md): ${doc.summary}`),
    "",
    "## Demonstrations (live pages)",
    "",
    ...DEMOS.map((demo) => `- [${demo.title}](${SITE}/${demo.slug}/): ${demo.summary}`),
    `- [Languages](${SITE}/languages/): every language of the languages repository, with its outputs.`,
    "",
    "## Source",
    "",
    `- [Paidia](${FRAMEWORK_REPO}): the framework; its docs/plan.md lists every design decision, each a file in docs/decisions/.`,
    `- [languages](${LANGUAGES_REPO}): the ready-made language packages.`,
    "",
    "## Optional",
    "",
    `- [About this site](${SITE}/about/): how it is hosted and what that changes for security.`,
    "",
  ];
  return new Response(lines.join("\n"), {
    headers: { "Content-Type": "text/plain; charset=utf-8" },
  });
};
