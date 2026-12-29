import { escapeHtml } from "../lib/highlight";
import type { ExampleContent } from "../lib/example";

/** The table that the program reads until the reader picks one. */
export const SAMPLE = `mountain,continent,metres,first ascent
Everest,Asia,8849,1953
K2,Asia,8611,1954
Aconcagua,South America,6961,1897
Denali,North America,6190,1913
Kilimanjaro,Africa,5895,1889
Elbrus,Europe,5642,1874
Vinson,Antarctica,4892,1966`;

const CODE = `# Summary of a CSV file, column by column
import csv
from statistics import mean

with open("data.csv") as file:
    rows = list(csv.DictReader(file))

print(len(rows), "rows")
for name in rows[0]:
    values = [row[name] for row in rows]
    try:
        n = [float(value) for value in values]
        print(f"{name}: {min(n):g} to {max(n):g},",
              f"mean {mean(n):.4g}")
    except ValueError:
        print(f"{name}: {len(set(values))} different values")`;

/** The program with the table as a file beside it, in the notation of the notes. */
export const PROGRAM = `# @filename: data.csv\n${SAMPLE}\n# @filename: main.py\n${CODE}`;

export default {
  description:
    "The reader chooses a CSV file from their computer, and a Python program summarizes its columns. The file stays in their browser.",
  tries: [
    ["file-up", "Choose a CSV file: the program summarizes its columns"],
    ["shield-check", "The file stays in your browser"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<label>Your own table (CSV)
  <input id="file" type="file" accept=".csv,text/csv"></label>
<paidia-playground id="table" language="python" tabs="run" notes>
  <pre><code>${escapeHtml(CODE).replaceAll("&quot;", '"')}</code></pre>
  <template data-file="data.csv">${SAMPLE}
</template>
</paidia-playground>
<script type="module" src="/file.js"></script>`,
    },
    {
      name: "file.js",
      language: "js",
      code: `const table = document.querySelector("#table");

document.querySelector("#file").addEventListener("change", async (event) => {
  const [file] = event.target.files;
  if (!file) return;
  table.files = [{ name: "data.csv", text: await file.text() }];
  table.run("run");
});`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { useState } from "react";
import program from "./table.py?raw"; // the files' texts, with Vite
import sample from "./sample.csv?raw";

export function OwnTable() {
  const [text, setText] = useState(sample);
  return (
    <>
      <label>
        Your own table (CSV){" "}
        <input
          type="file"
          accept=".csv,text/csv"
          onChange={async (event) => {
            const file = event.target.files?.[0];
            if (file) setText(await file.text());
          }}
        />
      </label>
      <Playground
        language="python"
        tabs="run"
        defaultValue={program}
        files={[{ name: "data.csv", text }]}
      />
    </>
  );
}`,
    },
  ],
  note: "The program reads text files. Save a spreadsheet as CSV first.",
  docs: ["input-and-files"],
} satisfies ExampleContent;
