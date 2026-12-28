import type { ExampleContent } from "../lib/example";
import js from "./files/savings.js?raw";

export const CODE = `monthly = 100
rate = 3
years = 10

paid = total = 0
for month in range(years * 12):
    paid += monthly
    total = (total + monthly) * (1 + rate / 1200)
print(f"You pay in{paid:>9,} " + "█" * round(15 * paid / total))
print(f"You have  {total:>9,.0f} " + "█" * 15)`;

/** The sliders: each has the name of the variable that it sets. */
export const SLIDERS = [
  { name: "monthly", label: "Euros a month", min: 10, max: 500, value: 100 },
  { name: "rate", label: "Percent a year", min: 0, max: 10, value: 3 },
  { name: "years", label: "Years", min: 1, max: 40, value: 10 },
] as const;

export default {
  description:
    "Three sliders and a result that follows them. A Python program that the reader does not see works it out.",
  tries: [
    ["play", "Press Run once: Python is downloaded then"],
    ["sliders-horizontal", "Move a slider, and the result follows"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<div class="sliders">
${SLIDERS.map(
  ({ name, label, min, max, value }) => `  <label>${label}
    <input name="${name}" type="range" min="${min}" max="${max}" value="${value}">
    <output>${value}</output></label>`,
).join("\n")}
</div>
<paidia-output for="savings" output="run" controls></paidia-output>

<div hidden>
  <paidia-playground id="savings" language="python" editor="none"
    load="eager" precompute>
    <pre><code>${CODE}</code></pre>
  </paidia-playground>
</div>
<script type="module" src="/savings.js"></script>`,
    },
    { name: "savings.js", language: "js", code: js },
  ],
  docs: ["input-and-files", "scripts"],
} satisfies ExampleContent;
