import { escapeHtml } from "../lib/highlight";
import type { ExampleContent } from "../lib/example";

/** The table that the program reads until the reader picks one. */
export const SAMPLE = `city,country,people
Lagos,Nigeria,15400000
Kano,Nigeria,4100000
Lima,Peru,10100000
Cusco,Peru,430000
Porto,Portugal,240000`;

const CODE = `import csv

with open("data.csv") as file:
    rows = list(csv.DictReader(file))

print(len(rows), "rows")
for name in rows[0]:
    values = [row[name] for row in rows]
    if all(value.isdecimal() for value in values):
        print(f"{name}: {sum(map(int, values)):,} in all")
    else:
        print(f"{name}: {len(set(values))} different")`;

/** The program with the table as a file beside it, in the notation of the notes. */
export const PROGRAM = `# @filename: data.csv\n${SAMPLE}\n# @filename: main.py\n${CODE}`;

export default {
  description:
    "The reader picks a table from their own disk and a Python program reads it. The file stays in their browser.",
  tries: [
    ["play", "Press Run to read the sample"],
    ["file-up", "Then choose a table of your own"],
    ["shield-check", "Your file stays in your browser"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<label>Your own table (CSV)
  <input id="file" type="file" accept=".csv,text/csv"></label>
<paidia-playground id="table" language="python" notes>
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
        defaultValue={program}
        files={[{ name: "data.csv", text }]}
      />
    </>
  );
}`,
    },
  ],
  note: "The file has to be text. Save a spreadsheet as CSV first.",
  docs: ["input-and-files"],
} satisfies ExampleContent;
