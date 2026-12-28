// Writes src/lib/cdn-hashes.json: for each language's npm package its version
// and the hash of its `cdn/index.json`, which a page names when it loads the
// language from a CDN (the framework's docs/cdn.md). The versions are those of
// the languages' own list of releases (the flake input `languages`), the files
// jsDelivr's. Run it once the input has moved to a new release:
//
//   node scripts/cdn-hashes.ts
//
// src/lib/sites.test.ts fails while a version is an old one.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";

const releases = JSON.parse(readFileSync(".cache/languages/npm/releases.json", "utf8")) as Record<
  string,
  { version: string }
>;

const entries = await Promise.all(
  Object.entries(releases).map(async ([id, { version }]) => {
    const url = `https://cdn.jsdelivr.net/npm/@paidia/lang-${id}@${version}/cdn/index.json`;
    const answer = await fetch(url);
    if (!answer.ok) throw new Error(`${url}: ${answer.status}`);
    const hash = createHash("sha256")
      .update(await answer.bytes())
      .digest("base64");
    return [id, { version, integrity: `sha256-${hash}` }] as const;
  }),
);
writeFileSync(
  "src/lib/cdn-hashes.json",
  `${JSON.stringify(Object.fromEntries(entries.sort(([a], [b]) => (a < b ? -1 : 1))), null, 2)}\n`,
);
