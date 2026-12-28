// What the search finds, for the dialog.
import type { APIRoute } from "astro";
import { searchIndex } from "../lib/search-index";

export const GET: APIRoute = () => Response.json(searchIndex());
