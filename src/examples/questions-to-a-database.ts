import type { ExampleContent } from "../lib/example";

const TABLES = `CREATE TABLE book (title TEXT, author TEXT, year INTEGER);
INSERT INTO book VALUES
  ('Emma', 'Austen', 1815),
  ('Persuasion', 'Austen', 1817),
  ('Middlemarch', 'Eliot', 1871),
  ('Dracula', 'Stoker', 1897);`;
const QUERY = `SELECT author, count(*) AS books, min(year) AS earliest
FROM book
GROUP BY author
ORDER BY books DESC, earliest;`;

export default {
  description:
    "The reader asks a small database questions in SQL and sees each answer as a table. The tables are made by code of yours that runs first.",
  play: { id: "books", language: "sql", code: QUERY, setup: TABLES, precompute: true },
  tries: [
    ["table", "Schema shows the table's columns"],
    ["eye", "The line above the code opens what makes the table"],
    ["rotate-ccw", "Delete rows without harm: each Run begins anew"],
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
import tables from "./books.sql?raw"; // the file's text, with Vite

const query = \`${QUERY}\`;

export function Books() {
  return <Playground language="sql" setup={tables} defaultValue={query} />;
}`,
    },
  ],
  note: "The database is SQLite in the reader's browser, not one of yours.",
  docs: ["notebooks", "outputs"],
} satisfies ExampleContent;
