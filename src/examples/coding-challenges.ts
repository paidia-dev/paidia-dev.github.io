import { escapeHtml } from "../lib/escape";
import type { ExampleContent } from "../lib/example";

interface Challenge {
  id: string;
  label: string;
  code: string;
  tests: string;
  hints: readonly string[];
  solution: string;
}

/** The task as a comment stands above the reader's code and above the solution. */
const challenge = (
  id: string,
  label: string,
  parts: { task: string; start: string; tests: string; hints: readonly string[]; solution: string },
): Challenge => ({
  id,
  label,
  code: `${parts.task}\n${parts.start}`,
  tests: parts.tests,
  hints: parts.hints,
  solution: `${parts.task}\n${parts.solution}`,
});

/** The challenges, the easiest first. Each start passes some of its tests and fails others. */
export const CHALLENGES: readonly Challenge[] = [
  challenge("palindrome", "Palindrome", {
    task: `# Check whether a text is a palindrome.
# Ignore case, spaces and punctuation.`,
    start: `def is_palindrome(text):
    return text == text[::-1]`,
    tests: `def test_word():
    assert is_palindrome("level")
def test_no_palindrome():
    assert not is_palindrome("levels")
def test_upper_case():
    assert is_palindrome("Level")
def test_sentence():
    assert is_palindrome("No lemon, no melon")`,
    hints: [
      "Compare only the letters, all of them in lower case.",
      "`char.isalnum()` is true for letters and digits.",
    ],
    solution: `def is_palindrome(text):
    letters = [char.lower() for char in text if char.isalnum()]
    return letters == letters[::-1]`,
  }),
  challenge("run-length", "Run-length encoding", {
    task: `# Replace each run of equal letters with the letter
# and its count: "aaabcc" becomes "a3b1c2".`,
    start: `from collections import Counter

def encode(text):
    runs = Counter(text).items()
    return "".join(f"{char}{count}" for char, count in runs)`,
    tests: `def test_three_runs():
    assert encode("aaabcc") == "a3b1c2"
def test_empty():
    assert encode("") == ""
def test_same_letter_twice():
    assert encode("aabaa") == "a2b1a2"`,
    hints: [
      "`Counter` counts a letter in the whole text, not in one run.",
      "`itertools.groupby` splits a text into runs of equal letters.",
    ],
    solution: `from itertools import groupby

def encode(text):
    runs = [(char, len(list(run))) for char, run in groupby(text)]
    return "".join(f"{char}{count}" for char, count in runs)`,
  }),
  challenge("intervals", "Merge intervals", {
    task: `# Merge the intervals that overlap:
# (1, 3) and (2, 6) become (1, 6).`,
    start: `def merge(intervals):
    merged = []
    for start, end in intervals:
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], end)
        else:
            merged.append((start, end))
    return merged`,
    tests: `def test_overlap():
    assert merge([(1, 3), (2, 6)]) == [(1, 6)]
def test_no_overlap():
    assert merge([(1, 2), (5, 8)]) == [(1, 2), (5, 8)]
def test_one_inside_another():
    assert merge([(1, 9), (2, 4)]) == [(1, 9)]
def test_unsorted():
    assert merge([(2, 6), (8, 9), (1, 3)]) == [(1, 6), (8, 9)]`,
    hints: [
      "The merged interval ends at the larger of the two ends.",
      "Sort the intervals before the loop.",
    ],
    solution: `def merge(intervals):
    merged = []
    for start, end in sorted(intervals):
        if merged and start <= merged[-1][1]:
            merged[-1] = (merged[-1][0], max(merged[-1][1], end))
        else:
            merged.append((start, end))
    return merged`,
  }),
  challenge("fewest-coins", "Fewest coins", {
    task: `# Find the fewest coins that add up to an amount.
# There is always a coin of 1.`,
    start: `def fewest_coins(amount, coins):
    count = 0
    for coin in sorted(coins, reverse=True):
        count += amount // coin
        amount %= coin
    return count`,
    tests: `def test_63_cents():
    assert fewest_coins(63, [1, 5, 10, 25]) == 6
def test_nothing():
    assert fewest_coins(0, [1, 5, 10, 25]) == 0
def test_two_of_3():
    assert fewest_coins(6, [1, 3, 4]) == 2`,
    hints: [
      "Taking the largest coin first gives 4 + 1 + 1 for 6, but 3 + 3 is shorter.",
      "Find the fewest coins for 1, then for 2, and so on up to the amount.",
    ],
    solution: `def fewest_coins(amount, coins):
    fewest = [0]
    for total in range(1, amount + 1):
        rests = [fewest[total - coin] for coin in coins if coin <= total]
        fewest.append(min(rests) + 1)
    return fewest[amount]`,
  }),
];

const html = ({ id, label, code, tests, hints, solution }: Challenge) => `
  <paidia-playground id="${id}" label="${label}"
    language="python" tabs="check" toolbar="reset stop check">
    <pre><code>${escapeHtml(code).replaceAll("&quot;", '"')}</code></pre>
    <template data-tests>
${tests}
    </template>
${hints.map((hint) => `    <template data-hint>${hint}</template>`).join("\n")}
    <template data-solution>
${solution.replaceAll("<", "&lt;")}
    </template>
  </paidia-playground>`;

export default {
  description:
    "Four programming problems in Python, one tab each, with hidden tests, hints and a solution. Each starts with a program that passes some of the tests and fails others.",
  wide: true,
  tries: [
    ["list-checks", "Press Check: some tests pass and others fail"],
    ["lightbulb", "Press Hint for a hint, or Solution to see the changed lines"],
    ["layers", "Choose another challenge: each keeps your program"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<link rel="stylesheet" href="/challenges.css">
<paidia-tabs label="Challenge">${CHALLENGES.slice(0, 1).map(html).join("")}

  <!-- One more <paidia-playground> for each challenge -->
</paidia-tabs>`,
    },
    {
      name: "challenges.css",
      language: "css",
      code: `/* The tests stand beside the code where there is room. */
paidia-playground {
  container-type: inline-size;
}
@container (min-width: 760px) {
  paidia-playground::part(root) {
    display: grid;
    grid-template: auto auto minmax(16rem, 1fr) / minmax(0, 2fr) minmax(0, 1fr);
    grid-auto-flow: row dense;
  }
  paidia-playground::part(toolbar) {
    grid-column: 1 / -1;
  }
  paidia-playground::part(editor) {
    grid-area: 2 / 1 / 4;
  }
  paidia-playground::part(output) {
    grid-area: 2 / 2 / span 8;
  }
}`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground, PlaygroundTabs } from "@paidia/react";
import { challenges } from "./challenges.ts";
import "./challenges.css";

export function Challenges() {
  return (
    <PlaygroundTabs label="Challenge">
      {challenges.map(({ id, label, code, tests, hints, solution }) => (
        <Playground
          key={id}
          id={id}
          label={label}
          language="python"
          tabs="check"
          toolbar={["reset", "stop", "check"]}
          defaultValue={code}
          tests={tests}
          hints={hints}
          solution={solution}
        />
      ))}
    </PlaygroundTabs>
  );
}`,
    },
  ],
  note: "The build of your site can check every challenge: the program at the start has to run, and the solution has to pass all tests.",
  docs: ["exercises", "tabs"],
} satisfies ExampleContent;
