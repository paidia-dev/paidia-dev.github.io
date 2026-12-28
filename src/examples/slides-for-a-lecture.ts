import type { ExampleContent } from "../lib/example";
import css from "./files/slides.css?raw";
import js from "./files/slides.js?raw";

export const CODE = `def ways(steps):
    if steps in (0, 1):
        return 1
    return ways(steps - 1) + ways(steps - 2)

print(ways(10))`;

export default {
  description:
    "A deck of three slides, one of which holds a Python program that runs in front of the audience.",
  wide: true,
  tries: [
    ["arrow-left-right", "Go on with Next, the arrow keys or a swipe"],
    ["play", "Run the program on the second slide, and change it"],
    ["maximize", "Full screen makes the text and the code as large as the room needs"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/slides.css">
<div class="deck">
  <section class="slides" tabindex="0" aria-label="Slides">
    <section>
      <h2>Recursion</h2>
      <p>A function that calls itself</p>
    </section>
    <section>
      <h2>How many ways up the stairs?</h2>
      <p>You take one step at a time, or two.</p>
      <paidia-playground language="python" editor="basic">
        <pre><code>${CODE}</code></pre>
      </paidia-playground>
    </section>
    <section>
      <h2>What does it cost?</h2>
      <p>Each call makes two more. Go back, and try 25 steps.</p>
    </section>
  </section>
  <div class="deck-bar">
    <button type="button" data-act="back">Back</button>
    <output>1 of 3</output>
    <button type="button" data-act="next">Next</button>
    <button type="button" data-act="full">Full screen</button>
  </div>
</div>
<script type="module" src="/slides.js"></script>`,
    },
    { name: "slides.css", language: "css", code: css },
    { name: "slides.js", language: "js", code: js },
  ],
  note: 'On a page that you show yourself, write <code>preload="engine"</code> on the playground: Python then starts while you talk about the first slide, and Run answers at once.',
  docs: ["styling", "elements"],
} satisfies ExampleContent;
