/**
 * The framework's TypeScript template, the λ-calculus package (`lambda-template`),
 * read at build time from the framework source the flake input provides
 * (`.cache/framework`), so the files shown on the "Bring your language" page are
 * the files of the package that runs there and cannot drift from it.
 */
import { readFileSync } from "node:fs";

const DIR = `${process.cwd()}/.cache/framework/templates/typescript`;

const read = (path: string) => readFileSync(`${DIR}/${path}`, "utf8");

export interface TemplateFile {
  /** The path in the framework repository. */
  path: string;
  /** What the file is, in a sentence. */
  role: string;
  text: string;
}

export const TEMPLATE_EXAMPLE = read("examples/church.lam");

export function templateFiles(): TemplateFile[] {
  return [
    {
      path: "templates/typescript/source.json",
      role: "The manifest: the language's name, extensions, outputs and workers.",
      text: read("source.json"),
    },
    {
      path: "templates/typescript/lambda-template.tmLanguage.json",
      role: "The grammar, a TextMate grammar: it colours the editor.",
      text: read("lambda-template.tmLanguage.json"),
    },
    {
      path: "templates/typescript/src/server.ts",
      role: "The worker: a language server and the outputs, on serve() from code-playgrounds/worker.",
      text: read("src/server.ts"),
    },
  ];
}
