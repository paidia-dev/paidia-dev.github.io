/**
 * The HTML that puts a playground on a page, as text: the `<paidia-playground>`
 * a page writes. The home page renders its hero playground and shows this
 * snippet from the same props, so that the two cannot drift. `attributes` are
 * the element's own (`language`, `label`, ...); `code` is its program.
 */
export function embedHtml(attributes: Record<string, string>, code: string): string {
  const attrs = Object.entries(attributes)
    .map(
      ([name, value]) => ` ${name}="${value.replaceAll("&", "&amp;").replaceAll('"', "&quot;")}"`,
    )
    .join("");
  return `<paidia-playground${attrs}>\n${code
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")}</paidia-playground>\n`;
}
