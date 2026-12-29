import type { ExampleContent } from "../lib/example";

const TABLES = `CREATE VIEW animal (name, bpm, years) AS VALUES
  ('hamster', 450, 3), ('rabbit', 205, 9), ('cat', 150, 15),
  ('human', 65, 80), ('cow', 65, 22), ('elephant', 30, 70),
  ('whale', 20, 80);`;
const QUERY = `-- Heartbeats in a lifetime
-- bpm: beats per minute, years: life expectancy
SELECT name, bpm, years,
  round(bpm * 60.0 * 24 * 365 * years / 1e9, 1)
    AS billions
FROM animal
ORDER BY bpm DESC;`;

export default {
  description:
    "The reader queries a small database in SQL and sees each result as a table. Code of yours, which runs first, creates the tables.",
  play: { id: "hearts", language: "sql", code: QUERY, setup: TABLES, precompute: true },
  tries: [
    ["heart-pulse", "Change the last line to ORDER BY billions DESC: humans come first"],
    ["eye", "Open the line above the code to see how the table is created"],
    ["table", "Open Schema to see the tables and their columns"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="sql" precompute>
  <template data-setup>
${TABLES}
  </template>
  <pre><code>${QUERY}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`sql setup
${TABLES}
\`\`\`

\`\`\`sql playground precompute
${QUERY}
\`\`\``,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import tables from "./animals.sql?raw"; // the file's text, with Vite

const query = \`${QUERY}\`;

export function Hearts() {
  return <Playground language="sql" setup={tables} defaultValue={query} />;
}`,
    },
  ],
  note: "The database is SQLite in the reader's browser. It is not connected to a database on your server.",
  docs: ["notebooks", "outputs"],
} satisfies ExampleContent;
