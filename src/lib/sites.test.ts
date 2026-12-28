// The steps of "Add it to your site": every word to fill in is one that the
// planner fills, and what they name of the languages' npm packages is current.
import { readFileSync } from "node:fs";
import { expect, test } from "vitest";
import cdnHashes from "./cdn-hashes.json";
import { languageFills } from "./fills.ts";
import { HOSTS, programFills, SITES } from "./sites.ts";

test("every word to fill in has something to stand there", () => {
  const known = Object.keys({ ...languageFills(["python"]), ...programFills("python") });
  const code = [...SITES.flatMap((site) => site.steps), ...HOSTS.map((host) => host.step)]
    .map((step) => step.code)
    .join("\n");
  const asked = new Set(code.match(/\b(?:LANGUAGE|HELLO|CDN)_[A-Z]+\b/g));
  expect([...asked].filter((word) => !known.includes(word))).toEqual([]);
  expect(asked.size).toBeGreaterThan(3);
});

test("the CDN's versions are the released ones (scripts/cdn-hashes.ts)", () => {
  const releases = JSON.parse(readFileSync(".cache/languages/npm/releases.json", "utf8")) as Record<
    string,
    { version: string }
  >;
  const versions = (of: Record<string, { version: string }>) =>
    Object.fromEntries(Object.entries(of).map(([id, { version }]) => [id, version]));
  expect(versions(cdnHashes)).toEqual(versions(releases));
});
