import type { ExampleContent } from "../lib/example";

export const TABLES = `-- Olympic champions over 100 metres, times in seconds
CREATE VIEW winner (year, men, women) AS VALUES
  (1928, 10.8, 12.2), (1948, 10.3, 11.9), (1960, 10.2, 11.0),
  (1968, 9.95, 11.08), (1988, 9.92, 10.54), (1996, 9.84, 10.94),
  (2008, 9.69, 10.78), (2024, 9.79, 10.72);`;
export const QUERY = `-- Olympic champions over 100 metres:
-- average speed in km/h
SELECT year,
  round(360 / men, 1) AS men,
  round(360 / women, 1) AS women
FROM winner;`;
export const CHART = `speed <- read.csv("speed.csv")
matplot(speed$year, speed[-1],
        type = "b", pch = 19, lty = 1,
        col = c("#3b82c4", "#ff7a45"),
        xlab = "", ylab = "km/h",
        main = "Olympic champions over 100 metres")
legend("bottomright", names(speed)[-1],
       pch = 19, col = c("#3b82c4", "#ff7a45"))`;

export default {
  description:
    "A query in SQL and a chart in R: the R program reads the result of the query as a CSV file and draws it.",
  tries: [
    ["table", "Change FROM winner to FROM winner WHERE year > 1960"],
    ["play", "Press Run at the chart: the changed query runs first, then the chart is drawn"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="winners" language="sql" tabs="run" precompute>
  <template data-setup>
${TABLES}
  </template>
  <pre><code>${QUERY}</code></pre>
</paidia-playground>
<paidia-playground id="chart" language="r" tabs="run" notes precompute>
  <pre><code>${CHART.replaceAll("<", "&lt;")}</code></pre>
  <template data-file="speed.csv" data-from="winners"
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

const files = [{ name: "speed.csv", text: "", from: "winners", output: "run" }];

export function Winners() {
  return (
    <>
      <Playground id="winners" language="sql" tabs="run" setup={tables} defaultValue={query} />
      <Playground id="chart" language="r" tabs="run" files={files} defaultValue={chart} />
    </>
  );
}`,
    },
  ],
  note: "R is a download of 16 MB. A Python program can read the file too, with the module csv.",
  docs: ["input-and-files", "results-before-run"],
} satisfies ExampleContent;
