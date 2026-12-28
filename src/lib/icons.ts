/**
 * The drawings of the icons, from Lucide (ISC): what is inside the <svg>, by
 * the icon's name. Read when the site is built; only the icons a page uses are
 * in it. The GitHub mark is GitHub's own.
 */
import { readFileSync } from "node:fs";
import { createRequire } from "node:module";

type Node = [tag: string, attributes: Record<string, string | number>];

const nodes = JSON.parse(
  readFileSync(createRequire(import.meta.url).resolve("lucide-static/icon-nodes.json"), "utf8"),
) as Record<string, Node[]>;

export function iconBody(name: string): string {
  const icon = nodes[name];
  if (!icon) throw new Error(`Lucide has no icon named ${name}`);
  return icon
    .map(([tag, attributes]) => {
      const written = Object.entries(attributes).filter(([key]) => key !== "key");
      return `<${tag} ${written.map(([key, value]) => `${key}="${value}"`).join(" ")}/>`;
    })
    .join("");
}

/** The drawings of several icons, for an island that shows them. */
export const iconBodies = (names: Iterable<string>): Record<string, string> =>
  Object.fromEntries([...new Set(names)].map((name) => [name, iconBody(name)]));

export const GITHUB_MARK =
  "M8 0C3.58 0 0 3.58 0 8c0 3.54 2.29 6.53 5.47 7.59.4.07.55-.17.55-.38 0-.19-.01-.82-.01-1.49-2.01.37-2.53-.49-2.69-.94-.09-.23-.48-.94-.82-1.13-.28-.15-.68-.52-.01-.53.63-.01 1.08.58 1.23.82.72 1.21 1.87.87 2.33.66.07-.52.28-.87.51-1.07-1.78-.2-3.64-.89-3.64-3.95 0-.87.31-1.59.82-2.15-.08-.2-.36-1.02.08-2.12 0 0 .67-.21 2.2.82a7.6 7.6 0 0 1 4 0c1.53-1.04 2.2-.82 2.2-.82.44 1.1.16 1.92.08 2.12.51.56.82 1.27.82 2.15 0 3.07-1.87 3.75-3.65 3.95.29.25.54.73.54 1.48 0 1.07-.01 1.93-.01 2.2 0 .21.15.46.55.38A8 8 0 0 0 16 8c0-4.42-3.58-8-8-8z";
