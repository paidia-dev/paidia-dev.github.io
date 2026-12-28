/**
 * An Astro integration that moves each page's Content-Security-Policy <meta>
 * to the first place in its head, after `<meta charset>`. Astro writes the
 * policy after the head's own elements, and a policy in a <meta> governs only
 * what follows it. Paidia's integration does the same for the pages with a
 * playground (`host: "none"`); this one does it for every page, since this
 * site's rule holds for each (the `csp` check).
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
