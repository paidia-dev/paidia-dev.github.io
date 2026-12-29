/**
 * "Programs kept on your server" (src/examples/programs-kept-on-your-server.astro):
 * the editor saves over HTTP, as in an app. This site has no server, so the
 * example's own (lib/programs-server.ts) answers here in the page, and the
 * list beside the editor shows what it was asked.
 */
import { httpStorage } from "@paidia/core";
import { Playground } from "@paidia/solid";
import { createSignal, For, Show } from "solid-js";
import { programs } from "../lib/programs-server";
import "../lib/ui/sandbox";

interface Asked {
  method: string;
  status: number;
  meaning: string;
}
const SHOWN = 4;

const meaning = (method: string, status: number) => {
  if (status === 404) return "nothing kept yet";
  if (status === 412) return "a newer one stays";
  return { GET: "gave the program", PUT: "kept the program", DELETE: "forgot it" }[method] ?? "";
};

export function KeptProgram(props: { program: string; path: string }) {
  const [visit, setVisit] = createSignal(1);
  const [asked, setAsked] = createSignal<readonly Asked[]>([]);
  const [text, setText] = createSignal("");

  const kept: Parameters<typeof programs>[1] = new Map();
  const storage = httpStorage("/api/", {
    fetch: async (input, init) => {
      const request = new Request(input, init);
      const answer = await programs(request, kept);
      const { method } = request;
      const { status } = answer;
      setAsked((before) =>
        [...before, { method, status, meaning: meaning(method, status) }].slice(-SHOWN),
      );
      const [entry] = kept.values();
      const [file] = (entry?.program as { files?: { text: string }[] } | undefined)?.files ?? [];
      setText(file?.text ?? "");
      return answer;
    },
  });

  return (
    <div class="kept">
      <div class="kept-page">
        <Show when={visit()} keyed>
          <Playground
            id="lesson"
            language="python"
            toolbar="reset run stop"
            tabs="run"
            defaultValue={props.program}
            storage={storage}
            storageKey="lesson-3"
          />
        </Show>
        <button class="button" type="button" onClick={() => setVisit((n) => n + 1)}>
          Open the page again
        </button>
      </div>
      <section class="code" aria-label="Your server">
        <div class="code-head">
          <span>Your server</span>
          <span class="mono">{props.path}</span>
        </div>
        <ol class="mono" aria-live="polite">
          <For each={asked()}>
            {(one) => (
              <li>
                <b>{one.method}</b> <b>{one.status}</b> <span>{one.meaning}</span>
              </li>
            )}
          </For>
        </ol>
        <pre>
          <code>{text() || "Nothing kept yet. Change the program."}</code>
        </pre>
      </section>
    </div>
  );
}
