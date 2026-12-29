/**
 * Each document as Markdown, for agents: `/docs/<slug>.md`. A document that this site had under
 * another name says where its text is now.
 */
import type { APIRoute, GetStaticPaths } from "astro";
import { markdownOf, onGitHub } from "../../lib/docs";
import { DOCS, RENAMED } from "../../lib/docs-list";
import { SITE } from "../../lib/site";

function moved(places: readonly string[]): string {
  const links = places.map((place) => {
    const doc = DOCS.find(({ slug }) => slug === place);
    return doc ? `[${doc.title}](${SITE}/docs/${doc.slug}.md)` : `[${place}](${onGitHub(place)})`;
  });
  return `This document is now ${new Intl.ListFormat("en-GB").format(links)}.\n`;
}

export const getStaticPaths = (() => [
  ...DOCS.map((doc) => ({ params: { slug: doc.slug }, props: { text: markdownOf(doc) } })),
  ...Object.entries(RENAMED).map(([slug, places]) => ({
    params: { slug },
    props: { text: moved(places) },
  })),
]) satisfies GetStaticPaths;

export const GET: APIRoute<{ text: string }> = ({ props }) =>
  new Response(props.text, { headers: { "content-type": "text/markdown; charset=utf-8" } });
