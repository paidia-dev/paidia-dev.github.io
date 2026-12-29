import type { ExampleContent } from "../lib/example";

export const CODE = `\\title "Ode to Joy"
\\tempo 120
\\instrument "Acoustic Grand Piano"

E4.4 E4.4 F4.4 G4.4 | G4.4 F4.4 E4.4 D4.4 |
C4.4 C4.4 D4.4 E4.4 | E4.4 {d} D4.8 D4.2`;

export default {
  description:
    "A tune that is written as text, with its sheet music. Each note is marked in the score and in the text while it sounds.",
  tries: [
    ["play", "Press Play, and follow the notes"],
    ["mouse-pointer-click", "Press a note in the score: it leads to its place in the text"],
    ["pencil-line", "Change E4 to C5, and the score is drawn again"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground language="alphatex" tabs="music" autorun>
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`alphatex playground tabs="music" autorun
${CODE}
\`\`\``,
    },
  ],
  note: "Nothing sounds before the reader presses Play.",
  docs: ["outputs"],
} satisfies ExampleContent;
