import type { ExampleContent } from "../lib/example";

/** The programs of the small app, by the names of its buttons. */
export const PROGRAMS = {
  Squares: "print(sum(n * n for n in range(1, 11)))",
  Countdown: 'print(*range(5, 0, -1), "Go")',
} as const;

export default {
  description:
    "An app holds the text of the editor and the result of the last run as its own state, in React, Vue, Svelte or Solid.",
  tries: [
    ["keyboard", "Type: the app counts the characters"],
    ["play", "Run: the app has the result"],
    ["square-pen", "Countdown changes the program"],
  ],
  sources: [
    {
      name: "React",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/react
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/react";
import { useState } from "react";

const squares = "${PROGRAMS.Squares}";
const countdown = '${PROGRAMS.Countdown}';

export function App() {
  const [code, setCode] = useState(squares);
  const [result, setResult] = useState("none yet");
  return (
    <main>
      <button onClick={() => setCode(squares)}>Squares</button>
      <button onClick={() => setCode(countdown)}>Countdown</button>
      <Playground
        language="python"
        value={code}
        onChange={(value) => setCode(value)}
        onItems={({ output, items, final }) => {
          if (output === "run" && final) setResult(itemsToText(items));
        }}
      />
      <p>Characters: {code.length}</p>
      <p>Last result: {result}</p>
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

const squares = "${PROGRAMS.Squares}";
const countdown = '${PROGRAMS.Countdown}';

const code = ref(squares);
const result = ref("none yet");
function show({ output, items, final }: ItemsDetail) {
  if (output === "run" && final) result.value = itemsToText(items);
}
</script>

<template>
  <button @click="code = squares">Squares</button>
  <button @click="code = countdown">Countdown</button>
  <Playground language="python" v-model="code" @items="show" />
  <p>Characters: {{ code.length }}</p>
  <p>Last result: {{ result }}</p>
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

  const squares = "${PROGRAMS.Squares}";
  const countdown = '${PROGRAMS.Countdown}';

  let code = $state(squares);
  let result = $state("none yet");
  function show({ output, items, final }: ItemsDetail) {
    if (output === "run" && final) result = itemsToText(items);
  }
</script>

<button onclick={() => (code = squares)}>Squares</button>
<button onclick={() => (code = countdown)}>Countdown</button>
<Playground language="python" bind:value={code} onitems={show} />
<p>Characters: {code.length}</p>
<p>Last result: {result}</p>`,
    },
    {
      name: "Solid",
      language: "tsx",
      code: `// npm install @paidia/core @paidia/solid
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/solid";
import { createSignal } from "solid-js";

const squares = "${PROGRAMS.Squares}";
const countdown = '${PROGRAMS.Countdown}';

export function App() {
  const [code, setCode] = createSignal(squares);
  const [result, setResult] = createSignal("none yet");
  return (
    <main>
      <button onClick={() => setCode(squares)}>Squares</button>
      <button onClick={() => setCode(countdown)}>Countdown</button>
      <Playground
        language="python"
        value={code()}
        onInput={(value) => setCode(value)}
        onItems={({ output, items, final }) => {
          if (output === "run" && final) setResult(itemsToText(items));
        }}
      />
      <p>Characters: {code().length}</p>
      <p>Last result: {result()}</p>
    </main>
  );
}`,
    },
  ],
  noteUnderProgram: true,
  note: 'The languages are files of your site, at <code>/paidia/</code>. <a href="/start/">Add it to your site</a> shows the command that puts them there.',
  docs: ["frameworks", "scripts"],
} satisfies ExampleContent;
