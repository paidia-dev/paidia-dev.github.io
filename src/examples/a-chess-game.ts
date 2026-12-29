import type { ExampleContent } from "../lib/example";
import css from "./files/chess.css?raw";

export const CODE = `[Event "The Immortal Game"]
[Site "London"]
[Date "1851.06.21"]
[White "Adolf Anderssen"]
[Black "Lionel Kieseritzky"]
[Result "1-0"]

1. e4 e5 2. f4 exf4 3. Bc4 Qh4+ 4. Kf1 b5
5. Bxb5 Nf6 6. Nf3 Qh6 7. d3 Nh5 8. Nh4 Qg5
9. Nf5 c6 10. g4 Nf6 11. Rg1 {White sacrifices
a bishop.} cxb5 12. h4 Qg6 13. h5 Qg5 14. Qf3 Ng8
15. Bxf4 Qf6 16. Nc3 Bc5 17. Nd5 Qxb2
18. Bd6 {White sacrifices both rooks.}
Bxg1 19. e5 Qxa1+ 20. Ke2 Na6 21. Nxg7+ Kd8
22. Qf6+ {White sacrifices the queen.} Nxf6
23. Be7# {Checkmate with a bishop and two
knights.} 1-0`;

export default {
  description:
    "The Immortal Game of 1851 on a board, move by move: for a chess column, a club or a lesson.",
  wide: true,
  tries: [
    ["step-forward", "Press Next to go through the game move by move"],
    ["list", "Open Moves to read every move in words"],
    ["pencil-line", "Paste a game of your own in PGN and press Run"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/chess.css">

<paidia-playground id="immortal" language="chess" tabs="game moves" precompute>
  <pre><code>${CODE}</code></pre>
</paidia-playground>

<!-- After your site is built, this writes the boards into its pages:
     npx paidia pages public public/paidia
-->`,
    },
    { name: "chess.css", language: "css", code: css },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`chess playground tabs="game moves" precompute
${CODE}
\`\`\``,
    },
    {
      name: "One position",
      language: "html",
      code: `<!-- A position in FEN: the board alone, here the end of the game. -->
<paidia-playground language="chess" tabs="position" precompute>
  <pre><code>r1bk3r/p2pBpNp/n4n2/1p1NP2P/6P1/3P4/P1P1K3/q5b1 b - - 1 23</code></pre>
</paidia-playground>`,
    },
  ],
  note: 'PGN is the text format that chess programs and websites export. Games of Go work in the same way: <a class="link" href="/languages/go-game/">Go</a>.',
  docs: ["results-before-run"],
} satisfies ExampleContent;
