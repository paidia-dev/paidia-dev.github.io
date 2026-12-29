import type { ExampleContent } from "../lib/example";

/** The program that the page's own buttons run. */
export const CODE = `for sheep in range(1, 6):
    print(sheep, "sheep")
print("Good night")`;

export default {
  description:
    "The playground has no bar of its own. Buttons of the page run the program, copy it and bring its text back.",
  tries: [
    ["moon", "Count sheep runs the program"],
    ["pencil", "Change the 6 and count again"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-control for="sheep" name="run">
  <button type="button">Count sheep</button>
</paidia-control>
<paidia-control for="sheep" name="reset">
  <button type="button">Start over</button>
</paidia-control>
<paidia-control for="sheep" name="copy">
  <button type="button">Copy the program</button>
</paidia-control>

<paidia-playground id="sheep" language="python" toolbar="none">
  <pre><code>${CODE}</code></pre>
</paidia-playground>
<script type="module" src="/sheep.js"></script>`,
    },
    {
      name: "sheep.js",
      language: "js",
      code: `// The text of an output that is still empty names your button.
document.querySelector("#sheep").messages = { pressRun: "Press Count sheep." };`,
    },
    {
      name: "HTML, no element",
      language: "html",
      code: `<!-- The browser's own way to press a button for another element. -->
<button type="button" commandfor="sheep" command="--run">Count sheep</button>
<button type="button" commandfor="sheep" command="--reset">Start over</button>
<button type="button" commandfor="sheep" command="--copy">Copy the program</button>

<paidia-playground id="sheep" language="python" toolbar="none">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundControl } from "@paidia/react";

const program = \`${CODE}\`;
// The text of an output that is still empty names your button.
const words = { pressRun: "Press Count sheep." };

export function Sheep() {
  return (
    <>
      <PlaygroundControl htmlFor="sheep" name="run">
        <button type="button">Count sheep</button>
      </PlaygroundControl>
      <PlaygroundControl htmlFor="sheep" name="reset">
        <button type="button">Start over</button>
      </PlaygroundControl>
      <PlaygroundControl htmlFor="sheep" name="copy">
        <button type="button">Copy the program</button>
      </PlaygroundControl>
      <Playground
        id="sheep"
        language="python"
        toolbar="none"
        defaultValue={program}
        messages={words}
      />
    </>
  );
}`,
    },
  ],
  noteUnderProgram: true,
  note: "A program that came by a link runs only when the reader presses. These buttons count as that press, a script that calls <code>run()</code> does not.",
  docs: ["scripts"],
} satisfies ExampleContent;
