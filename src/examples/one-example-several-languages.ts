import type { ExampleContent } from "../lib/example";

interface Group {
  task: string;
  programs: readonly (readonly [id: string, language: string, code: string])[];
}

/** Two tasks, each in three languages (one-example-several-languages.astro draws them). */
export const GROUPS: readonly Group[] = [
  {
    task: "Read JSON",
    programs: [
      [
        "read-python",
        "python",
        `import json

text = '{"name": "Ada", "born": 1815}'
person = json.loads(text)
print(person["name"], person["born"])`,
      ],
      [
        "read-javascript",
        "javascript",
        `const text = '{"name": "Ada", "born": 1815}';
const person = JSON.parse(text);
console.log(person.name, person.born);`,
      ],
      [
        "read-ruby",
        "ruby",
        `require "json"

text = '{"name": "Ada", "born": 1815}'
person = JSON.parse(text)
puts "#{person["name"]} #{person["born"]}"`,
      ],
    ],
  },
  {
    task: "Write JSON",
    programs: [
      [
        "write-python",
        "python",
        `import json

person = {"name": "Ada", "born": 1815}
print(json.dumps(person, indent=2))`,
      ],
      [
        "write-javascript",
        "javascript",
        `const person = { name: "Ada", born: 1815 };
console.log(JSON.stringify(person, null, 2));`,
      ],
      [
        "write-ruby",
        "ruby",
        `require "json"

person = { name: "Ada", born: 1815 }
puts JSON.pretty_generate(person)`,
      ],
    ],
  },
];

const html = ({ task, programs }: Group) => `<h2>${task}</h2>
<paidia-tabs label="Language" sync="language">
${programs
  .map(
    ([, language, code]) => `  <paidia-playground language="${language}" tabs="run" precompute>
    <pre><code>${code}</code></pre>
  </paidia-playground>`,
  )
  .join("\n")}
</paidia-tabs>`;
const markdown = ({ task, programs }: Group) =>
  [
    `## ${task}`,
    ...programs.map(
      ([, language, code]) =>
        `\`\`\`${language} playground tab tabs="run" precompute\n${code}\n\`\`\``,
    ),
  ].join("\n\n");

export default {
  description:
    "The same program in Python, JavaScript and Ruby, one tab each. The choice of a language holds for every example of the site.",
  tries: [
    ["layers", "Choose JavaScript: the second example changes too"],
    ["download", "A language is downloaded when you run it for the first time"],
    ["pencil", "Edit a program and switch tabs: each tab keeps your changes"],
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
        <Playground key={language} language={language} tabs="run" defaultValue={code} />
      ))}
    </PlaygroundTabs>
  );
}`,
    },
  ],
  note: "The reader's choice is stored in their browser, in <code>localStorage</code>. Mention it where your site lists what it stores.",
  docs: ["tabs"],
} satisfies ExampleContent;
