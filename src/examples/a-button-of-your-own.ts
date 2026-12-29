import type { ExampleContent } from "../lib/example";

/** The program that the page's own buttons run. */
export const CODE = `# Roll two dice
from random import randint

a, b = randint(1, 6), randint(1, 6)
print(f"{a} + {b} = {a + b}")`;

export default {
  description:
    "A playground without a toolbar. Buttons of the page run the program, reset it and copy it.",
  tries: [
    ["dices", "Press Roll the dice to run the program"],
    ["pencil", "Change both 6 to 20 and roll again. Start over restores the program"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-control for="dice" name="run">
  <button type="button">Roll the dice</button>
</paidia-control>
<paidia-control for="dice" name="reset">
  <button type="button">Start over</button>
</paidia-control>
<paidia-control for="dice" name="copy">
  <button type="button">Copy the program</button>
</paidia-control>

<paidia-playground id="dice" language="python" tabs="run" toolbar="none">
  <pre><code>${CODE}</code></pre>
</paidia-playground>
<script type="module" src="/dice.js"></script>`,
    },
    {
      name: "dice.js",
      language: "js",
      code: `// The text of the empty output names your button.
document.querySelector("#dice").messages = { pressRun: "Press Roll the dice." };`,
    },
    {
      name: "HTML, no element",
      language: "html",
      code: `<!-- The browser's own way to press a button for another element. -->
<button type="button" commandfor="dice" command="--run">Roll the dice</button>
<button type="button" commandfor="dice" command="--reset">Start over</button>
<button type="button" commandfor="dice" command="--copy">Copy the program</button>

<paidia-playground id="dice" language="python" tabs="run" toolbar="none">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundControl } from "@paidia/react";

const program = \`${CODE}\`;
// The text of the empty output names your button.
const words = { pressRun: "Press Roll the dice." };

export function Dice() {
  return (
    <>
      <PlaygroundControl htmlFor="dice" name="run">
        <button type="button">Roll the dice</button>
      </PlaygroundControl>
      <PlaygroundControl htmlFor="dice" name="reset">
        <button type="button">Start over</button>
      </PlaygroundControl>
      <PlaygroundControl htmlFor="dice" name="copy">
        <button type="button">Copy the program</button>
      </PlaygroundControl>
      <Playground
        id="dice"
        language="python"
        tabs="run"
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
  note: "A program that was opened from a link runs only when the reader presses a button. These buttons count, a script that calls <code>run()</code> does not.",
  docs: ["scripts"],
} satisfies ExampleContent;
