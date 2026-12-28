/**
 * The search of the whole site: a dialog over the page, opened by the header's
 * button, by `/` and by Ctrl+K. A combobox with a list of links, after the
 * ARIA pattern: the arrow keys move, Enter opens, Escape closes, and the
 * browser gives the focus back. The entries are fetched at the first opening
 * (lib/search-index.ts).
 */
import { createMemo, createSignal, For, flush, onSettled, Show } from "solid-js";
import { pieces, score } from "../lib/fuzzy";
import type { Entry, SearchIndex } from "../lib/search-types";

const MOST = 8;
const EMPTY: SearchIndex = { entries: [], often: [], icons: {} };

function find(index: SearchIndex, query: string): readonly Entry[] {
  if (!query) return index.often.flatMap((n) => index.entries[n] ?? []);
  return index.entries
    .map((entry) => ({ entry, fits: score(query, entry.title, entry.words, entry.weight) }))
    .filter(({ fits }) => fits > 0)
    .sort((a, b) => b.fits - a.fits)
    .slice(0, MOST)
    .map(({ entry }) => entry);
}

function Icon(props: { body: string }) {
  return <svg class="icon" viewBox="0 0 24 24" aria-hidden="true" innerHTML={props.body} />;
}

const SEARCH = '<path d="m21 21-4.34-4.34"/><circle cx="11" cy="11" r="8"/>';
const CLOSE = '<path d="M18 6 6 18"/><path d="m6 6 12 12"/>';

export function Search() {
  let dialog!: HTMLDialogElement;
  let input!: HTMLInputElement;
  let list!: HTMLDivElement;
  const [index, setIndex] = createSignal(EMPTY);
  const [typed, setTyped] = createSignal("");
  const [at, setAt] = createSignal(0);
  const query = () => typed().trim();
  const found = createMemo(() => find(index(), query()));

  const type = (text: string) => {
    setTyped(text);
    setAt(0);
  };
  const open = async () => {
    if (dialog.open) return;
    type("");
    input.value = "";
    dialog.showModal();
    input.focus();
    if (index().entries.length > 0) return;
    const answer = await fetch("/search.json");
    if (answer.ok) setIndex((await answer.json()) as SearchIndex);
  };
  const move = (step: number) => {
    const count = found().length;
    if (count === 0) return;
    setAt((n) => (n + step + count) % count);
    flush();
    list.querySelector('[aria-selected="true"]')?.scrollIntoView({ block: "nearest" });
  };
  const onKeyDown = (event: KeyboardEvent) => {
    if (event.key === "ArrowDown" || event.key === "ArrowUp")
      move(event.key === "ArrowDown" ? 1 : -1);
    else if (event.key === "Enter")
      list.querySelector<HTMLAnchorElement>('[aria-selected="true"]')?.click();
    // Of itself, Escape would first empty the field.
    else if (event.key === "Escape") dialog.close();
    else return;
    event.preventDefault();
  };

  onSettled(() => {
    const done = new AbortController();
    const { signal } = done;
    document.addEventListener(
      "click",
      (event) => {
        if (event.target instanceof Element && event.target.closest("[data-search]")) void open();
      },
      { signal },
    );
    document.addEventListener(
      "keydown",
      (event) => {
        const target = event.composedPath()[0];
        const typing =
          target instanceof HTMLElement &&
          (target.isContentEditable || target.matches("input, textarea, select"));
        const slash = event.key === "/" && !typing;
        const chord = event.key.toLowerCase() === "k" && (event.metaKey || event.ctrlKey);
        if (event.defaultPrevented || !(slash || chord)) return;
        event.preventDefault();
        void open();
      },
      { signal },
    );
    return () => done.abort();
  });

  return (
    <dialog class="search" aria-label="Search" closedby="any" ref={dialog}>
      <div class="search-field">
        <Icon body={SEARCH} />
        <input
          ref={input}
          type="search"
          role="combobox"
          aria-expanded={found().length > 0 ? "true" : "false"}
          aria-controls="search-results"
          aria-autocomplete="list"
          aria-activedescendant={found().length > 0 ? `search-result-${at()}` : undefined}
          aria-label="Search"
          placeholder="Search"
          autocomplete="off"
          spellcheck={false}
          onInput={(event) => type(event.currentTarget.value)}
          onKeyDown={onKeyDown}
        />
        <button class="icon-button" type="button" aria-label="Close" onClick={() => dialog.close()}>
          <Icon body={CLOSE} />
        </button>
      </div>
      <div
        class="search-results"
        id="search-results"
        role="listbox"
        aria-label="Results"
        ref={list}
      >
        <For each={found()}>
          {(entry, n) => (
            <a
              id={`search-result-${n()}`}
              role="option"
              tabindex="-1"
              href={entry.href}
              aria-selected={n() === at() ? "true" : "false"}
              onPointerMove={() => setAt(n())}
              onClick={() => dialog.close()}
            >
              <Icon body={index().icons[entry.icon] ?? ""} />
              <span class={{ mono: entry.code === true }}>
                <For each={pieces(entry.title, query())}>
                  {(piece) => (
                    <Show when={piece.found} fallback={piece.text}>
                      <mark>{piece.text}</mark>
                    </Show>
                  )}
                </For>
              </span>
              <small>{entry.kind}</small>
            </a>
          )}
        </For>
      </div>
      <Show when={query() && index().entries.length > 0 && found().length === 0}>
        <p class="search-none">
          Nothing found. Try one word, such as a language or a kind of site.
        </p>
      </Show>
      <div class="search-keys">
        <span>
          <kbd>↑</kbd>
          <kbd>↓</kbd>Move
        </span>
        <span>
          <kbd>Enter</kbd>Open
        </span>
        <span>
          <kbd>Esc</kbd>Close
        </span>
      </div>
      <p class="sr-only" role="status">
        {query() ? `${found().length} ${found().length === 1 ? "result" : "results"}` : ""}
      </p>
    </dialog>
  );
}
