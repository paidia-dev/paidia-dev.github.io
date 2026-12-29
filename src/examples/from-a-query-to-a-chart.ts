import type { ExampleContent } from "../lib/example";

export const TABLES = `CREATE VIEW sale (day, item, sold) AS VALUES
  ('Mon', 'bread', 41), ('Mon', 'rolls', 78), ('Mon', 'cake', 12),
  ('Tue', 'bread', 38), ('Tue', 'rolls', 64), ('Tue', 'cake', 9),
  ('Wed', 'bread', 45), ('Wed', 'rolls', 81), ('Wed', 'cake', 22);`;
export const QUERY = `SELECT item, sum(sold) AS sold
FROM sale
GROUP BY item
ORDER BY sold DESC;`;
export const CHART = `rows <- read.csv("sales.csv")
barplot(rows$sold, names.arg = rows$item,
        col = "#ff7a45", border = NA)`;

export default {
  description:
    "A query in SQL and a chart in R: the program reads the rows of the query as a file, and draws them.",
  tries: [
    ["table", "Write day in the place of item, in the query and in the chart"],
    ["play", "Run draws the chart, and asks the database first if the query has changed"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="sales" language="sql" tabs="run" precompute>
  <template data-setup>
${TABLES}
  </template>
  <pre><code>${QUERY}</code></pre>
</paidia-playground>
<paidia-playground id="chart" language="r" notes precompute>
  <pre><code>${CHART.replaceAll("<", "&lt;")}</code></pre>
  <template data-file="sales.csv" data-from="sales"
    data-output="run"></template>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import tables from "./tables.sql?raw"; // the file's text, with Vite
import query from "./query.sql?raw";
import chart from "./chart.R?raw";

const files = [{ name: "sales.csv", text: "", from: "sales", output: "run" }];

export function Sales() {
  return (
    <>
      <Playground id="sales" language="sql" tabs="run" setup={tables} defaultValue={query} />
      <Playground id="chart" language="r" files={files} defaultValue={chart} />
    </>
  );
}`,
    },
  ],
  note: "R is 16 MB. A program in Python reads such a file too, with the module csv.",
  docs: ["input-and-files", "results-before-run"],
} satisfies ExampleContent;
