import type { ExampleContent } from "../lib/example";

export const CODE = `project = "my project"
print("This is", project)`;

export default {
  description:
    "A playground that keeps what the reader wrote in their own browser, so that it is still there tomorrow.",
  tries: [
    ["pencil-line", "Change the program, then load the page again"],
    ["hard-drive", "It stays in this browser and is sent nowhere"],
    ["rotate-ccw", "Reset brings the first program back and forgets yours"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<paidia-playground id="project" language="python" storage="local">
  <pre><code>${CODE}</code></pre>
</paidia-playground>`,
    },
    {
      name: "Astro",
      language: "astro",
      code: `---
import Playground from "@paidia/astro/Playground.astro";
import { project } from "../programs.ts";
---

<Playground id="project" language="python" code={project} storage="local" />`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { project } from "./programs.ts";

export function Project() {
  return (
    <Playground
      id="project"
      language="python"
      storage="local"
      defaultValue={project}
    />
  );
}`,
    },
  ],
  note: 'The program is kept under the page\'s address and the <code>id</code>, so do not change either. Where several students share a computer, write <code>storage="session"</code>: it is then gone once the tab is closed.',
  docs: ["save-and-share"],
} satisfies ExampleContent;
