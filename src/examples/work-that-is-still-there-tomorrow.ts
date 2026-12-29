import type { ExampleContent } from "../lib/example";

export const CODE = `# My Italian vocabulary
words = {
    "the sea": "il mare",
    "the sun": "il sole",
    "tomorrow": "domani",
}
for english, italian in words.items():
    print(f"{english:<12}{italian}")
print(len(words), "words")`;

export default {
  description:
    "A playground that stores the reader's program in their browser, so that it is still there on the next visit.",
  tries: [
    ["pencil-line", "Add a word, then load the page again: the word is still there"],
    ["hard-drive", "The program is stored in this browser and sent nowhere"],
    ["rotate-ccw", "Press Reset to restore the original program and delete yours"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="words" language="python" tabs="run" storage="local">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Astro",
      language: "astro",
      code: `---
import Playground from "@paidia/astro/Playground.astro";
import { words } from "../programs.ts";
---

<Playground id="words" language="python" tabs="run" code={words} storage="local" />`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { words } from "./programs.ts";

export function Words() {
  return (
    <Playground
      id="words"
      language="python"
      tabs="run"
      storage="local"
      defaultValue={words}
    />
  );
}`,
    },
  ],
  note: 'The program is kept under the page\'s address and the <code>id</code>, so do not change either. Where several students share a computer, write <code>storage="session"</code>: it is then gone once the tab is closed.',
  docs: ["save-and-share"],
} satisfies ExampleContent;
