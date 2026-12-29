import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";
import css from "./files/story.css?raw";

export const CODE = `// Flood: a decision game
VAR hours = 6
VAR safe = 0
VAR awake = false
You are the mayor. The river is rising.
-> office

=== office ===
{hours <= 0: -> morning}
Hours left: {hours}. People safe: {safe} of 900.
*   [Fill sandbags: 2 hours]
    {awake: The whole town helps.|Only a few people help.}
    ~ spend(2, 100 + 200 * awake)
*   [Send the buses: 3 hours]
    {awake: Every bus is full.|Most people are still asleep.}
    ~ spend(3, 300 + 300 * awake)
*   [Sound the siren: 1 hour]
    The town is awake.
    ~ awake = true
    ~ spend(1, 0)
+   [Wait for the next report: 2 hours]
    The river is still rising.
    ~ spend(2, 0)
-   -> office

=== morning ===
The town is flooded.
{safe < 900: {900 - safe} people need rescue.|All are safe.}
-> END

=== function spend(time, people) ===
~ hours -= time
~ safe += people`;

export default {
  description:
    "An interactive story in Ink: the reader is the mayor of a town before a flood and decides what to do. For news pages, lessons, training and games.",
  wide: true,
  tries: [
    ["users", "Choose what the mayor does. All 900 people can be saved"],
    ["rotate-ccw", "Press Run to start the story again"],
    ["pencil-line", "Set hours to 8 and press Run for more time"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/story.css">
<div class="story">
  <paidia-output for="flood" output="story"></paidia-output>
  <paidia-playground id="flood" language="ink" tabs="none" wrap="false" autorun>
    <pre><code>${escapeHtml(CODE)}</code></pre>
  </paidia-playground>
</div>`,
    },
    { name: "story.css", language: "css", code: css },
    {
      name: "Story alone",
      language: "html",
      code: `<!-- Without an editor: the reader sees the story and Run, which starts it again. -->
<paidia-playground language="ink" editor="none" tabs="story" autorun>
  <pre><code>${escapeHtml(CODE)}</code></pre>
</paidia-playground>`,
    },
  ],
  note: 'Ink is the scripting language that the studio inkle made for its games. Its <a class="link" href="/languages/ink/">package</a> has 94 KB.',
  docs: ["outputs"],
} satisfies ExampleContent;
