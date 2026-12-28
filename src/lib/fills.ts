/**
 * The words in capitals that name the reader's languages in the code of the
 * steps (lib/sites.ts), and what is written there for a choice of languages.
 * Shared by the build (components/Steps.astro) and the page (lib/ui/planner.ts).
 */
export const languageFills = (ids: readonly string[]): Record<string, string> => ({
  LANGUAGE_ID: ids[0] ?? "",
  LANGUAGE_PACKAGES: ids.map((id) => `@paidia/lang-${id}`).join(" "),
  LANGUAGE_DIRECTORIES: ids.map((id) => `node_modules/@paidia/lang-${id}`).join(" "),
});

/** A step's code with what stands for the words in capitals. */
export const fill = (code: string, fills: Record<string, string>) =>
  code.replace(new RegExp(Object.keys(fills).join("|"), "g"), (name) => fills[name] ?? "");
