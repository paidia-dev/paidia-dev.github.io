import type { ExampleContent } from "../lib/example";

export const PROGRAM = `-- Pythagorean triples up to 30
main :: IO ()
main = mapM_ print triangles

triangles :: [(Int, Int, Int)]
triangles =
  [ (a, b, c)
  | c <- [1 .. 30], b <- [1 .. c], a <- [1 .. b]
  , a * a + b * b == c * c
  ]`;

export default {
  description:
    "A Haskell program with its result in the page. The Run button shows the size of the download, and nothing is loaded before the reader presses it.",
  tries: [
    ["zap", "The result is part of the page: Haskell is not loaded yet"],
    ["download", "The Run button shows the size of the download"],
    ["save", "The browser keeps the files for the next visit"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="triangles" language="haskell"
  editor="basic" tabs="run" precompute>
  <pre><code>${PROGRAM.replaceAll("<", "&lt;")}</code></pre>
</paidia-playground>

<!-- After your site is built, this writes the results into its pages:
  npx paidia pages public public/paidia
-->`,
    },
    {
      name: "Markdown",
      language: "md",
      code: `\`\`\`haskell playground id="triangles" editor="basic" tabs="run" precompute
${PROGRAM}
\`\`\``,
    },
  ],
  note: "Haskell needs about 1 GB of memory while it runs, which can be too much for a phone.",
  docs: ["results-before-run", "sizes"],
} satisfies ExampleContent;
