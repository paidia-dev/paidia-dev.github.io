import type { ExampleContent } from "../lib/example";
import server from "../lib/programs-server.ts?raw";

/** The program that the page has for a reader who comes for the first time. */
export const PROGRAM = `# Lesson 3: loops
# Print the squares of the numbers from 1 to 10.
for n in range(1, 6):
    print(n, n * n)`;
/** What the editor asks the server for. */
export const PATH = "/api/programs/lesson-3";

const start = `const start = \`${PROGRAM}\`;`;

export default {
  description:
    "The editor saves the reader's program to your server while they type, so it is there on the next visit and on another computer.",
  wide: true,
  tries: [
    ["pencil", "Change the program: the server receives it"],
    ["rotate-cw", "Press Open the page again: the editor comes back with your program"],
    ["rotate-ccw", "Press Reset: the original program is back, and the server deletes yours"],
  ],
  sources: [
    {
      name: "React",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/react
import { httpStorage } from "@paidia/core";
import { Playground } from "@paidia/react";

${start}
const storage = httpStorage("/api/");

export function Lesson() {
  return (
    <Playground
      language="python"
      tabs="run"
      defaultValue={start}
      storage={storage}
      storageKey="lesson-3"
    />
  );
}`,
    },
    {
      name: "Vue",
      language: "vue",
      code: `<!-- npm install @paidia/core @paidia/vue -->
<script setup lang="ts">
import { httpStorage } from "@paidia/core";
import { Playground } from "@paidia/vue";

${start}
const storage = httpStorage("/api/");
</script>

<template>
  <Playground
    language="python"
    tabs="run"
    :default-value="start"
    :storage="storage"
    storage-key="lesson-3"
  />
</template>`,
    },
    {
      name: "Svelte",
      language: "svelte",
      code: `<!-- npm install @paidia/core @paidia/svelte -->
<script lang="ts">
  import { httpStorage } from "@paidia/core";
  import { Playground } from "@paidia/svelte";

  ${start}
  const storage = httpStorage("/api/");
</script>

<Playground
  language="python"
  tabs="run"
  defaultValue={start}
  {storage}
  storageKey="lesson-3"
/>`,
    },
    {
      name: "Solid",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/solid
import { httpStorage } from "@paidia/core";
import { Playground } from "@paidia/solid";

${start}
const storage = httpStorage("/api/");

export function Lesson() {
  return (
    <Playground
      language="python"
      tabs="run"
      defaultValue={start}
      storage={storage}
      storageKey="lesson-3"
    />
  );
}`,
    },
    { name: "server.ts", language: "ts", code: server },
  ],
  note: "This site has no server: the code of server.ts answers in the page itself and stores nothing after you leave. On a real server, identify the user by your site's session and store the programs in a database.",
  docs: ["scripts", "frameworks"],
} satisfies ExampleContent;
