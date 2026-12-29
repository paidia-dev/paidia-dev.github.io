import type { ExampleContent } from "../lib/example";

/** The program that the page opens with. */
export const CODE = `// The area of a shape, with a discriminated union
type Shape =
  | { kind: "circle"; radius: number }
  | { kind: "square"; side: number }
  | { kind: "rectangle"; width: number; height: number };

function area(shape: Shape): number {
  switch (shape.kind) {
    case "circle":
      return Math.PI * shape.radius ** 2;
    case "square":
      return shape.side ** 2;
    case "rectangle":
      return shape.width * shape.height;
  }
}

const shapes: Shape[] = [
  { kind: "circle", radius: 3 },
  { kind: "square", side: 5 },
  { kind: "rectangle", width: 4, height: 6 },
];
for (const shape of shapes) {
  console.log(shape.kind, area(shape).toFixed(1));
}`;

const attributes = 'share storage="local"\n  toolbar="share examples expand reset run stop"';

export default {
  description:
    "One large playground, here for TypeScript. Share gives a link that opens the page with the reader's program in it.",
  wide: true,
  tries: [
    ["share-2", "Change the program and press Share: the link contains your program"],
    ["list", "Press Examples to open another program, with its input, files and tests"],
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
  note: "The program is in the link itself, after the #, so your server neither receives nor stores it. A link can have up to 8000 characters.",
  docs: ["save-and-share", "editor"],
} satisfies ExampleContent;
