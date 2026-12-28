/**
 * The framework's JSON Schemas at the addresses that they give themselves, `/schemas/<name>.json`:
 * a language's `source.json` names one as its `$schema`, and the author's editor fetches it.
 */
import { readdirSync, readFileSync } from "node:fs";
import type { APIRoute, GetStaticPaths } from "astro";

const DIR = ".cache/framework/schemas";

export const getStaticPaths = (() =>
  readdirSync(DIR)
    .filter((file) => file.endsWith(".json"))
    .map((file) => ({ params: { name: file.replace(/\.json$/, "") } }))) satisfies GetStaticPaths;

export const GET: APIRoute = ({ params }) =>
  new Response(readFileSync(`${DIR}/${params["name"]}.json`), {
    headers: { "content-type": "application/schema+json" },
  });
