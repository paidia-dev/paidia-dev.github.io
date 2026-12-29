import type { ExampleContent } from "../lib/example";

export const CODE = `\\title "Ode to Joy"
\\tempo 120

\\track "Flute"
\\instrument Flute
:4 E5 E5 F5 G5 | G5 F5 E5 D5 |
C5 C5 D5 E5 | E5 {d} D5.8 D5.2

\\track "Cello"
\\instrument Cello
\\clef bass
:2 C3 E3 | G3 G2 | C3 E3 | G3 G2`;

export default {
  description:
    "A melody written as text, with its sheet music and its sound. Each note is marked in the score and in the text while it plays.",
  tries: [
    ["play", "Press Play: each note is marked while it plays"],
    ["mouse-pointer-click", "Press a note in the score to find it in the text"],
    ["pencil-line", "Change the first E5 to C5: the score is drawn again"],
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
  note: "The page makes no sound before the reader presses Play.",
  docs: ["outputs"],
} satisfies ExampleContent;
