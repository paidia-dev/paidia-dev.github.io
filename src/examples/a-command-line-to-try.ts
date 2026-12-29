import type { ExampleContent } from "../lib/example";

const CODE = `# Programming languages of the 1990s, by year
grep 199 languages.txt | sort -n -k 2`;
const LANGUAGES = `C           1972  static
C#          2000  static
C++         1985  static
COBOL       1959  static
Dart        2011  static
Fortran     1957  static
Go          2009  static
Haskell     1990  static
Java        1995  static
JavaScript  1995  dynamic
Julia       2012  dynamic
Kotlin      2011  static
Lisp        1960  dynamic
Lua         1993  dynamic
Perl        1987  dynamic
PHP         1995  dynamic
Python      1991  dynamic
Ruby        1995  dynamic
Rust        2012  static
Swift       2014  static
TypeScript  2012  static`;

export default {
  description:
    "A command line in the page: the reader runs grep, sort and pipes on a text file that you put beside the program.",
  play: {
    id: "terminal",
    language: "shell",
    code: CODE,
    files: [{ name: "languages.txt", text: `${LANGUAGES}\n` }],
    tabs: "run",
    precompute: true,
  },
  tries: [
    ["funnel", "Add | grep static to the last line and press Run"],
    ["hash", "Add | wc -l to count the languages"],
    ["file-text", "Run cat languages.txt to see the whole file"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="terminal" language="shell" tabs="run" notes precompute>
  <pre><code>${CODE}</code></pre>
  <template data-file="languages.txt">${LANGUAGES}
</template>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import languages from "./languages.txt?raw"; // the file's text, with Vite

const files = [{ name: "languages.txt", text: languages }];
const start = \`${CODE}\`;

export function Terminal() {
  return <Playground language="shell" tabs="run" files={files} defaultValue={start} />;
}`,
    },
  ],
  note: "The shell is Bash with grep, sed, awk, sort and the other common tools (4.7 MB). It has no access to the reader's files or the network.",
  docs: ["input-and-files"],
} satisfies ExampleContent;
