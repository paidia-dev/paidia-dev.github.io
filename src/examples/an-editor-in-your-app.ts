import type { ExampleContent } from "../lib/example";
import meadow from "./files/meadow.ts?raw";

/** The programs of the small app, by the names of its buttons. Neither moves the bee to the flower yet. */
export const PROGRAMS = {
  Arrows: `from time import sleep

for arrow in "→→→↑":
    print(arrow)
    sleep(0.3)`,
  "A staircase": `from time import sleep

for stair in range(3):
    for arrow in "→↑":
        print(arrow)
        sleep(0.3)`,
} as const;

export default {
  description:
    "A small game around an editor, in React, Vue, Svelte or Solid. The reader's Python program prints arrows, and the app moves a bee over a grid.",
  tries: [
    ["play", "Press Run: the bee moves with each arrow that the program prints"],
    ["flower-2", "Change the program so that the bee reaches the flower"],
    ["keyboard", "The app counts the characters of the program as you type"],
  ],
  sources: [
    {
      name: "React",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/react
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/react";
import { useState } from "react";
import { meadow } from "./meadow.ts";
import { arrows, staircase } from "./programs.ts";

export function App() {
  const [code, setCode] = useState(arrows);
  const [printed, setPrinted] = useState("");
  return (
    <main>
      <pre>{meadow(printed)}</pre>
      <button onClick={() => setCode(arrows)}>Arrows</button>
      <button onClick={() => setCode(staircase)}>A staircase</button>
      <Playground
        language="python"
        tabs="run"
        value={code}
        onChange={(value) => setCode(value)}
        onItems={({ output, items }) => {
          if (output === "run") setPrinted(itemsToText(items));
        }}
      />
      <p>{code.length} characters</p>
    </main>
  );
}`,
    },
    {
      name: "Vue",
      language: "vue",
      code: `<!-- npm install @paidia/core @paidia/vue -->
<script setup lang="ts">
import { itemsToText } from "@paidia/core/items";
import type { ItemsDetail } from "@paidia/core/element";
import { Playground } from "@paidia/vue";
import { ref } from "vue";
import { meadow } from "./meadow.ts";
import { arrows, staircase } from "./programs.ts";

const code = ref(arrows);
const printed = ref("");
function show({ output, items }: ItemsDetail) {
  if (output === "run") printed.value = itemsToText(items);
}
</script>

<template>
  <pre>{{ meadow(printed) }}</pre>
  <button @click="code = arrows">Arrows</button>
  <button @click="code = staircase">A staircase</button>
  <Playground language="python" tabs="run" v-model="code" @items="show" />
  <p>{{ code.length }} characters</p>
</template>`,
    },
    {
      name: "Svelte",
      language: "svelte",
      code: `<!-- npm install @paidia/core @paidia/svelte -->
<script lang="ts">
  import { itemsToText } from "@paidia/core/items";
  import type { ItemsDetail } from "@paidia/core/element";
  import { Playground } from "@paidia/svelte";
  import { meadow } from "./meadow.ts";
  import { arrows, staircase } from "./programs.ts";

  let code = $state(arrows);
  let printed = $state("");
  function show({ output, items }: ItemsDetail) {
    if (output === "run") printed = itemsToText(items);
  }
</script>

<pre>{meadow(printed)}</pre>
<button onclick={() => (code = arrows)}>Arrows</button>
<button onclick={() => (code = staircase)}>A staircase</button>
<Playground language="python" tabs="run" bind:value={code} onitems={show} />
<p>{code.length} characters</p>`,
    },
    {
      name: "Solid",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/solid
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/solid";
import { createSignal } from "solid-js";
import { meadow } from "./meadow.ts";
import { arrows, staircase } from "./programs.ts";

export function App() {
  const [code, setCode] = createSignal(arrows);
  const [printed, setPrinted] = createSignal("");
  return (
    <main>
      <pre>{meadow(printed())}</pre>
      <button onClick={() => setCode(arrows)}>Arrows</button>
      <button onClick={() => setCode(staircase)}>A staircase</button>
      <Playground
        language="python"
        tabs="run"
        value={code()}
        onInput={(value) => setCode(value)}
        onItems={({ output, items }) => {
          if (output === "run") setPrinted(itemsToText(items));
        }}
      />
      <p>{code().length} characters</p>
    </main>
  );
}`,
    },
    { name: "meadow.ts", language: "ts", code: meadow },
    {
      name: "programs.ts",
      language: "ts",
      code: Object.entries(PROGRAMS)
        .map(
          ([name, code]) =>
            `export const ${name === "Arrows" ? "arrows" : "staircase"} = \`${code}\`;`,
        )
        .join("\n\n"),
    },
  ],
  noteUnderProgram: true,
  note: 'The languages are files on your site, under <code>/paidia/</code>. <a href="/start/">Add it to your site</a> shows the command that puts them there.',
  docs: ["frameworks", "scripts"],
} satisfies ExampleContent;
