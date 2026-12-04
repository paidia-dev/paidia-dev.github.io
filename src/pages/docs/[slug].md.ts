// Each document as Markdown, with absolute links, for agents.
import type { APIRoute } from "astro";
import { DOCS, markdownOf } from "../../lib/docs";

export function getStaticPaths() {
  return DOCS.map((doc) => ({ params: { slug: doc.slug }, props: { doc } }));
}

export const GET: APIRoute = ({ props }) =>
  new Response(markdownOf(props["doc"], true), {
    headers: { "Content-Type": "text/markdown; charset=utf-8" },
  });
