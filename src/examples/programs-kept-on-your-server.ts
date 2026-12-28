import type { ExampleContent } from "../lib/example";
import server from "../lib/programs-server.ts?raw";

/** The program that the page has for a reader who comes for the first time. */
export const PROGRAM = `# Lesson 3: write your name
name = "…"
print("Hello", name)`;
/** What the editor asks the server for. */
export const PATH = "/api/programs/lesson-3";

const start = `const start = \`${PROGRAM}\`;`;

export default {
  description:
    "The editor saves the reader's program to your server while they type, so it is there again tomorrow and on another computer.",
  wide: true,
  tries: [
    ["pencil", "Write your name: the server gets it"],
    ["calendar-clock", "Come back tomorrow opens the page anew, with your program in it"],
    ["rotate-ccw", "Reset brings the page's program back, and the server forgets yours"],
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

<Playground language="python" defaultValue={start} {storage} storageKey="lesson-3" />`,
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
      defaultValue={start}
      storage={storage}
      storageKey="lesson-3"
    />
  );
}`,
    },
    { name: "server.ts", language: "ts", code: server },
  ],
  note: "This site has no server. A stand-in in the page answers with the code of server.ts, and forgets all once you leave. On a real one, find the user by your site's session and keep the programs in a database.",
  docs: ["scripts", "frameworks"],
} satisfies ExampleContent;
