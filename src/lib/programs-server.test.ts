// The server of "Programs kept on your server": what readers copy keeps the
// newest version, and answers as Paidia's `httpStorage` expects.
import { expect, test } from "vitest";
import { programs } from "./programs-server.ts";

const URL = "https://example.com/api/programs/lesson-3";

test("a program is kept, given back and forgotten", async () => {
  const kept = new Map();
  const ask = (method: string, headers: Record<string, string> = {}, body?: string) =>
    programs(new Request(URL, { method, headers, ...(body ? { body } : {}) }), kept);
  const first = JSON.stringify({ files: [{ name: "main.py", text: "1" }] });

  expect((await ask("GET")).status).toBe(404);
  const put = await ask("PUT", { "If-None-Match": "*" }, first);
  expect(put.status).toBe(200);
  const version = put.headers.get("ETag") ?? "";
  const got = await ask("GET");
  expect(got.headers.get("ETag")).toBe(version);
  expect(await got.json()).toMatchObject({ provenance: "reader", files: [{ text: "1" }] });

  // Two computers saved: the one that knows only an older version changes nothing.
  expect((await ask("PUT", { "If-None-Match": "*" }, first)).status).toBe(412);
  expect((await ask("PUT", { "If-Match": version }, first)).status).toBe(200);
  expect((await ask("PUT", { "If-Match": version }, first)).status).toBe(412);

  expect((await ask("DELETE")).status).toBe(204);
  expect((await ask("GET")).status).toBe(404);
});
