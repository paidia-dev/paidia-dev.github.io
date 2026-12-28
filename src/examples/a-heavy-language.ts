import type { ExampleContent } from "../lib/example";

export const PROGRAM = `isPrime :: Int -> Bool
isPrime n = and [n \`mod\` d /= 0 | d <- [2 .. n - 1]]

main :: IO ()
main = print (take 10 (filter isPrime [2 ..]))`;

export default {
  description:
    "A Haskell program with its result in the page. The Run button says how large the download is, and nothing loads before it.",
  tries: [
    ["zap", "The result is there before anything of Haskell loads"],
    ["download", "The Run button says how much it is going to load"],
    ["save", "The browser keeps the files for the next page"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="primes" language="haskell"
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
      code: `\`\`\`haskell playground id="primes" editor="basic" tabs="run" precompute
${PROGRAM}
\`\`\``,
    },
  ],
  note: "Haskell takes about 1 GB of memory while it runs, perhaps too much for a phone.",
  docs: ["results-before-run", "sizes"],
} satisfies ExampleContent;
