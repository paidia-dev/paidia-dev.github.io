/**
 * Code as HTML with a class for each kind of word (`c-keyword`, `c-string`, …;
 * styles/code.css). Shiki's own output writes `style` attributes, which the
 * page's policy makes browsers ignore. Runs when the site is built.
 */
import {
  type BundledLanguage,
  bundledLanguages,
  codeToTokens,
  createCssVariablesTheme,
} from "shiki";

const theme = createCssVariablesTheme({
  name: "classes",
  variablePrefix: "--",
  variableDefaults: {},
});

/** Shiki's kinds of word, and the class of each; the others keep the text's colour. */
const CLASSES: Record<string, string> = {
  keyword: "c-keyword",
  string: "c-string",
  "string-expression": "c-string",
  constant: "c-number",
  function: "c-function",
  comment: "c-comment",
  link: "c-string",
};

export const escapeHtml = (text: string) =>
  text.replace(/&/g, "&amp;").replace(/</g, "&lt;").replace(/>/g, "&gt;").replace(/"/g, "&quot;");

/** The code coloured, or only escaped for a language that Shiki does not know. */
export async function highlight(code: string, language: string): Promise<string> {
  if (!(language in bundledLanguages)) return escapeHtml(code);
  const { tokens } = await codeToTokens(code, { lang: language as BundledLanguage, theme });
  return tokens
    .map((line) =>
      line
        .map((token) => {
          const kind = /--token-([a-z-]+)\)/.exec(token.color ?? "")?.[1];
          const cls = kind && CLASSES[kind];
          const text = escapeHtml(token.content);
          return cls ? `<span class="${cls}">${text}</span>` : text;
        })
        .join(""),
    )
    .join("\n");
}
