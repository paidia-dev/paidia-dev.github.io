import type { ExampleContent } from "../lib/example";
import css from "./files/slides.css?raw";
import js from "./files/slides.js?raw";

export const CODE = `numbers = [2**n for n in range(1000)]
first = [str(number)[0] for number in numbers]

for digit in "123456789":
    share = first.count(digit) / len(first)
    print(digit, "█" * round(60 * share), f"{share:.0%}")`;

export default {
  description:
    "Three slides on Benford's law. One of them contains a Python program that runs during the lecture.",
  wide: true,
  tries: [
    ["arrow-left-right", "Press Next or an arrow key, or swipe, to change the slide"],
    ["play", "Run the program on the second slide. Change 2**n to 3**n and run it again"],
    ["maximize", "Full screen enlarges the text and the code for a projector"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/slides.css">
<div class="deck">
  <section class="slides" tabindex="0" aria-label="Slides">
    <section>
      <h2>First digits</h2>
      <p>In many data sets, 30 % of the numbers begin with the digit 1. This is Benford's law.</p>
    </section>
    <section>
      <h2>Powers of two</h2>
      <p>The first digits of 1, 2, 4, 8, 16 and so on, up to 2<sup>999</sup></p>
      <paidia-playground language="python" editor="basic" tabs="run">
        <pre><code>${CODE}</code></pre>
      </paidia-playground>
    </section>
    <section>
      <h2>Where it is used</h2>
      <p>The amounts on invoices follow Benford's law too. Invented amounts often do not, so auditors test for it.</p>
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
  note: 'On a page that you show yourself, write <code>preload="engine"</code> on the playground: Python then starts when the page opens, and the program runs at once.',
  docs: ["styling", "elements"],
} satisfies ExampleContent;
