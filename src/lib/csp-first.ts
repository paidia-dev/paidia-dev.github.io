/**
 * An Astro integration that moves each page's Content-Security-Policy <meta>
 * to the first place in its head, after `<meta charset>`. Astro writes the
 * policy after the head's own elements; a policy in a <meta> governs only what
 * follows it, and the framework's check for a host without headers
 * (`host: "none"`, D75) requires it first. It runs before the framework's own
 * `astro:build:done` hook, which verifies the result (astro.config.ts lists it
 * first).
 */
import { readdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";
import { fileURLToPath } from "node:url";
import type { AstroIntegration } from "astro";

const POLICY = /<meta http-equiv="content-security-policy"[^>]*>/i;
const CHARSET = /<meta charset="utf-8"\s*\/?>/i;

function* pages(dir: string): Generator<string> {
  for (const entry of readdirSync(dir, { withFileTypes: true })) {
    const path = join(dir, entry.name);
    if (entry.isDirectory()) yield* pages(path);
    else if (entry.name.endsWith(".html")) yield path;
  }
}

export function policyFirst(): AstroIntegration {
  return {
    name: "policy-first",
    hooks: {
      "astro:build:done": ({ dir }) => {
        for (const path of pages(fileURLToPath(dir))) {
          const html = readFileSync(path, "utf8");
          const policy = POLICY.exec(html)?.[0];
          const charset = CHARSET.exec(html);
          if (!policy || !charset) continue;
          const without = html.replace(policy, "");
          const at = CHARSET.exec(without);
          if (!at) continue;
          const end = at.index + at[0].length;
          writeFileSync(path, without.slice(0, end) + policy + without.slice(end));
        }
      },
    },
  };
}
