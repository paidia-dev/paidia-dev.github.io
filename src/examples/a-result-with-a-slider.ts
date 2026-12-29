import type { ExampleContent } from "../lib/example";
import js from "./files/sunflower.js?raw";

export const CODE = `; Sunflower: the angle between one seed and the next
make "angle 137.5
make "seeds 400

to petals :colour
  setpencolor :colour
  repeat 21 [
    penup forward 130 left 45 pendown
    filled :colour [repeat 2 [repeat 9 [forward 16 right 10] right 90]]
    penup right 45 back 130 right 360 / 21
  ]
end

to dot :size :colour
  setpensize :size setpencolor :colour
  pendown forward 0 penup
end

setbackground "#17324d hideturtle
petals "darkorange right 180 / 21 petals "gold
dot 306 "#5b2e12
repeat :seeds [
  forward 7.2 * sqrt repcount
  dot 5 + repcount / 80 "khaki
  back 7.2 * sqrt repcount right :angle
]`;

/** The sliders: each has the name of the variable that it sets. */
export const SLIDERS = [
  { name: "angle", label: "Angle", min: 120, max: 145, step: 0.1, value: 137.5 },
  { name: "seeds", label: "Seeds", min: 10, max: 400, step: 1, value: 400 },
] as const;

export default {
  description:
    "Two sliders set the angle between the seeds of a sunflower and their number. A hidden Logo program draws the flower.",
  tries: [
    ["sliders-horizontal", "Move Angle: the seeds fill the head without gaps only near 137.5°"],
    ["sprout", "Move Seeds from 10 to 400: the head fills from the centre"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<div class="sliders">
${SLIDERS.map(
  ({ name, label, min, max, step, value }) => `  <label>${label}
    <input name="${name}" type="range" min="${min}" max="${max}" step="${step}" value="${value}">
    <output>${value}</output></label>`,
).join("\n")}
</div>
<paidia-output for="sunflower" output="run"></paidia-output>

<div hidden>
  <paidia-playground id="sunflower" language="logo" editor="none"
    load="eager" precompute>
    <pre><code>${CODE}</code></pre>
  </paidia-playground>
</div>
<script type="module" src="/sunflower.js"></script>`,
    },
    { name: "sunflower.js", language: "js", code: js },
  ],
  note: "The picture is in the page from the start, and Logo (70 KB) is downloaded when a slider moves. For a larger language, write <code>controls</code> on the output: it then has a Run button.",
  docs: ["input-and-files", "scripts"],
} satisfies ExampleContent;
