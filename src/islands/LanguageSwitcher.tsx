// One idea in many languages: chips choose the language, and the playground
// below is made again for it. The choice is kept in the address's fragment.
// Rendered in the browser alone (`client:only="solid-js"`).
import { createSignal, For, onSettled, Show } from "solid-js";
import { Playground } from "code-playgrounds/solid";
import "code-playgrounds/solid/playground.css";

export interface Entry {
  id: string;
  label: string;
  code: string;
}

export interface LanguageSwitcherProps {
  entries: readonly Entry[];
}

export default function LanguageSwitcher(props: LanguageSwitcherProps) {
  const [chosen, setChosen] = createSignal<string>();
  const current = () => props.entries.find((e) => e.id === chosen()) ?? props.entries[0];

  onSettled(() => {
    const wanted = decodeURIComponent(location.hash.slice(1));
    if (props.entries.some((e) => e.id === wanted)) setChosen(wanted);
  });

  const choose = (id: string) => {
    setChosen(id);
    history.replaceState(null, "", `#${encodeURIComponent(id)}`);
  };

  return (
    <div class="switcher">
      <ul class="chips" aria-label="Languages">
        <For each={props.entries}>
          {(entry) => (
            <li>
              <button
                type="button"
                class="chip"
                aria-pressed={current()?.id === entry.id ? "true" : "false"}
                onClick={() => choose(entry.id)}
              >
                {entry.label}
              </button>
            </li>
          )}
        </For>
      </ul>
      <Show when={current()} keyed>
        {(entry) => (
          <Playground language={entry.id} code={entry.code} label={`${entry.label} program`} />
        )}
      </Show>
    </div>
  );
}
