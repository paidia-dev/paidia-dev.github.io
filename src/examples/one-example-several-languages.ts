import type { ExampleContent } from "../lib/example";

interface Group {
  question: string;
  programs: readonly (readonly [id: string, language: string, code: string])[];
}

/** Two questions, each answered in three languages (one-example-several-languages.astro draws them). */
export const GROUPS: readonly Group[] = [
  {
    question: "How many words are there?",
    programs: [
      ["words-python", "python", `text = "to be or not to be"\nprint(len(text.split()))`],
      [
        "words-javascript",
        "javascript",
        `const text = "to be or not to be";\nconsole.log(text.split(" ").length);`,
      ],
      ["words-ruby", "ruby", `text = "to be or not to be"\nputs text.split.size`],
    ],
  },
  {
    question: "And how many different ones?",
    programs: [
      ["different-python", "python", `text = "to be or not to be"\nprint(len(set(text.split())))`],
      [
        "different-javascript",
        "javascript",
        `const text = "to be or not to be";\nconsole.log(new Set(text.split(" ")).size);`,
      ],
      ["different-ruby", "ruby", `text = "to be or not to be"\nputs text.split.uniq.size`],
    ],
  },
];

const html = ({ question, programs }: Group) => `<p>${question}</p>
<paidia-tabs label="Language" sync="language">
${programs
  .map(
    ([, language, code]) => `  <paidia-playground language="${language}" precompute>
    <pre><code>${code}</code></pre>
  </paidia-playground>`,
  )
  .join("\n")}
</paidia-tabs>`;
const markdown = ({ question, programs }: Group) =>
  [
    question,
    ...programs.map(
      ([, language, code]) => `\`\`\`${language} playground tab precompute\n${code}\n\`\`\``,
    ),
  ].join("\n\n");

export default {
  description:
    "The same example in Python, JavaScript and Ruby under a row of tabs. A choice of language holds for every example of the site.",
  tries: [
    ["layers", "Choose JavaScript: the second example follows"],
    ["download", "A language downloads once you run it"],
    ["pencil", "Each tab keeps what you type in it"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `${GROUPS.slice(0, 1).map(html).join("")}

<!-- The next example: the same \`sync\`, so the same choice. -->
<paidia-tabs label="Language" sync="language">
  …
</paidia-tabs>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `<!-- The build turns the word \`tab\` on. In astro.config.mjs:
     paidia({ …, tabGroups: { label: "Language", sync: "language" } }) -->

${GROUPS.slice(0, 1).map(markdown).join("")}`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundTabs } from "@paidia/react";

/** The same program in several languages: \`{ python: "…", ruby: "…" }\`. */
export function Example({ programs }: { programs: Record<string, string> }) {
  return (
    <PlaygroundTabs label="Language" sync="language">
      {Object.entries(programs).map(([language, code]) => (
        <Playground key={language} language={language} defaultValue={code} />
      ))}
    </PlaygroundTabs>
  );
}`,
    },
  ],
  note: "The reader's choice is kept in their browser, in <code>localStorage</code>. Say so where your site lists what it stores.",
  docs: ["tabs"],
} satisfies ExampleContent;
