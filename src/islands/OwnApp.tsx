/**
 * "An editor in your app" (src/examples/an-editor-in-your-app.astro): the text
 * of the editor and the result of the last run are signals of the app, which
 * has buttons of its own that put another program in the editor.
 */
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/solid";
import { createSignal, For } from "solid-js";

export function OwnApp(props: { programs: Readonly<Record<string, string>> }) {
  const [code, setCode] = createSignal(() => Object.values(props.programs)[0] ?? "");
  const [result, setResult] = createSignal("");

  return (
    <div class="own-app">
      <div class="options">
        <For each={Object.entries(props.programs)}>
          {([name, program]) => (
            <button
              class="choice"
              type="button"
              aria-pressed={code() === program ? "true" : "false"}
              onClick={() => setCode(program)}
            >
              {name}
            </button>
          )}
        </For>
      </div>
      <Playground
        id="own-app"
        language="python"
        toolbar="reset run stop"
        tabs="run"
        value={code()}
        onInput={(value) => setCode(value)}
        onItems={({ output, items, final }) => {
          if (output === "run" && final) setResult(itemsToText(items).trim());
        }}
      />
      <dl>
        <div>
          <dt>Characters</dt>
          <dd>{code().length}</dd>
        </div>
        <div>
          <dt>Last result</dt>
          <dd class="mono">{result() || "none yet"}</dd>
        </div>
      </dl>
    </div>
  );
}
