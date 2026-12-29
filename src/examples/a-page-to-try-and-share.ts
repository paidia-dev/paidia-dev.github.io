import type { ExampleContent } from "../lib/example";

/** The program that the page opens with. */
export const CODE = `interface Planet {
  name: string;
  days: number;
}
const planets: Planet[] = [
  { name: "Mercury", days: 88 },
  { name: "Venus", days: 225 },
  { name: "Mars", days: 687 },
  { name: "Jupiter", days: 4333 },
];

const age = 30;
for (const { name, days } of planets) {
  const years = (age * 365.25) / days;
  console.log(name.padEnd(8), years.toFixed(1), "years");
}`;

const attributes = 'share storage="local"\n  toolbar="share examples expand reset run stop"';

export default {
  description:
    "One large playground to try things in. Share gives a link that opens the page with the reader's program in it.",
  wide: true,
  tries: [
    ["share-2", "Write your own age and press Share: the link holds your program"],
    ["list", "Examples opens another program, with its input, files and tests"],
    ["save", "Your program is still here when you come back"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/try.css">
<paidia-playground id="try" language="typescript"
  ${attributes}>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "try.css",
      language: "css",
      code: `/* Where there is room, the result stands beside the code. */
paidia-playground {
  container-type: inline-size;
}
@container (min-width: 760px) {
  paidia-playground::part(root) {
    display: grid;
    grid-template: auto auto minmax(8rem, 1fr) / minmax(0, 3fr) minmax(0, 2fr);
    grid-auto-flow: row dense;
  }
  paidia-playground::part(toolbar) {
    grid-column: 1 / -1;
  }
  paidia-playground::part(editor) {
    grid-area: 2 / 1 / 4;
  }
  paidia-playground::part(tabs) {
    grid-area: 2 / 2;
  }
  paidia-playground::part(output) {
    grid-area: 3 / 2 / span 8;
  }
}`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import start from "./start.ts?raw"; // the file's text, with Vite
import "./try.css";

export function Try() {
  return (
    <Playground
      id="try"
      language="typescript"
      defaultValue={start}
      share
      storage="local"
      toolbar={["share", "examples", "expand", "reset", "run", "stop"]}
    />
  );
}`,
    },
  ],
  note: "Your server neither sees nor stores the program: it is in the link itself, after the #. A link holds up to 8000 characters.",
  docs: ["save-and-share", "editor"],
} satisfies ExampleContent;
