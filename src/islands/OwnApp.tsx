/**
 * "An editor in your app" (src/examples/an-editor-in-your-app.astro): the text
 * of the editor and what the program printed are signals of the app, which draws
 * a meadow from the printed arrows and has buttons of its own that put another
 * program in the editor.
 */
import { itemsToText } from "@paidia/core/items";
import { Playground } from "@paidia/solid";
import { createSignal, For } from "solid-js";
import { meadow } from "../examples/files/meadow";
import "../lib/ui/sandbox";

export function OwnApp(props: { programs: Readonly<Record<string, string>> }) {
  const [code, setCode] = createSignal(() => Object.values(props.programs)[0] ?? "");
  const [printed, setPrinted] = createSignal("");
  const words = () =>
    meadow(printed()).includes("🍯")
      ? "The bee has reached the flower"
      : "A meadow: the bee is not at the flower yet";

  return (
    <div class="own-app">
      <pre class="meadow" role="img" aria-label={words()}>
        {meadow(printed())}
      </pre>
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
        onItems={({ output, items }) => {
          if (output === "run") setPrinted(itemsToText(items));
        }}
      />
      <p>{code().length} characters</p>
    </div>
  );
}
