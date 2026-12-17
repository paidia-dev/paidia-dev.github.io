---
paths:
  - "src/**/*.tsx"
---

# Islands: Solid 2

Islands are Solid 2 (`solid-js` and `@solidjs/web` 2.0.5, `@astrojs/solid-js` 8.0.1, which
compiles through `@solidjs/vite-plugin`), the only JSX framework. Taken from the
stack spec's §3.4 (*Moving to Solid 2.0*) on 2026-12-04. Written from the skills Solid ships for
agents, which are the reference to read before writing Solid and to check a name against:

- `node_modules/solid-js/skills/solid-2.0/SKILL.md`: the primer, three rules and the 1.x
  corrections. Read it once per session before writing Solid.
- `node_modules/solid-js/skills/solid-2.0-cheatsheet/SKILL.md`: every API's exact form.
- `node_modules/solid-js/skills/reactivity-diagnostics/SKILL.md`: one section per dev
  diagnostic code (`STRICT_READ_UNTRACKED`, `REACTIVE_WRITE_IN_OWNED_SCOPE`, …), with its
  fix. A code in the console is fixed at its cause, never silenced.
- The migration guide and its topic documents: `documentation/solid-2.0/` in
  github.com/solidjs/solid. Signatures: `node_modules/solid-js/types/`,
  `node_modules/@solidjs/web/types/`.

Training data is mostly 1.x and React: both look plausible and are wrong here. **No React,
ever.**

## The model

- **A component runs once**, to set up. After that only reactive reads re-run: JSX
  expressions, memos and effects' compute halves, each when a signal it read changes.
- **No reactive reads at the top of a body** (`STRICT_READ_UNTRACKED`): read in JSX, a
  function, `createMemo`, an effect's compute, or a handler. Flow callbacks (`<For>`,
  `<Show>`, `<Match>`) are owners, not tracking scopes: read their accessors in JSX.
  `untrack` is for a deliberate one-time read, never to silence the warning. Local state
  seeded from a prop is `createSignal(() => props.initial)`.
- **Writes are batched per microtask.** After `setX(1)`, `x()` still returns the old value
  until the batch flushes. Compute the new value into a local and use that; `flush()` only at
  an imperative boundary that must see the DOM now (focus, measuring), and in tests before
  asserting. `batch` is gone: writes in one handler land together anyway.
- **No writes in an owned scope** (`REACTIVE_WRITE_IN_OWNED_SCOPE` throws): not in a
  component body, a memo, or an effect's compute. Write from handlers, timers,
  `onSettled` and effect apply halves. `{ ownedWrite: true }` only for a truly internal
  signal.

## Habits that break it (1.x and React)

- **Props destructured** (`({ x })`, `const x = props.x`) → read `props.x` where it is used.
  Defaults: `merge({ size: 3 }, props)`; groups: `omit(props, "a", "b")`. `merge` treats
  `undefined` as a value.
- **Accessors passed as props** (`value={count}`) → pass the value: `value={count()}`.
- **A one-function effect** → `createEffect(() => compute(), (value, prev) => { apply;
  return cleanup; })`. The compute only reads; the apply does the work and returns its
  cleanup. Effects never compare: put a `createMemo` in front when the apply should skip an
  unchanged value. `on(…)` is gone: the compute is the dependency list; `{ defer: true }`
  skips the first run.
- **An effect that copies one signal into another** → a function or `createMemo`; derived
  state with a setter is `createSignal(() => …)`.
- **`onMount`** → `onSettled(() => { setup; return cleanup; })`. It runs after the first
  settle with the refs set, and may write signals. For component-level setup and teardown,
  return the cleanup from it rather than calling `onCleanup`, which is for cleanup inside a
  computation.
- **`onCleanup` in a `ref` callback** → refs are unowned in 2.0: lifecycle goes into
  `onSettled` in the body, or into a directive factory's owned setup half
  (`ref={tooltip(opts)}`; arrays compose: `ref={[a, b]}`). A ref runs before the element is
  in the document.
- **An early return** → `<Show when={x()} fallback={…}>`. Non-keyed function children get a
  narrowed accessor: `{(u) => u().name}`.
- **`.map` in JSX** → `<For each={…}>`, whose child gets the item and an index accessor;
  `<For each={…} keyed={false}>` (1.x's `Index`) gives an item accessor and a plain number;
  `<Repeat count={n}>` gives a number.
- **`useState`** → `createSignal`; the getter is a call. Signals compare with `===`: set a
  new object, or use a store.
- **Path setters and `produce`** → stores take a draft: `setStore((s) => { s.cards[0].due =
  d; })`, or return a new value for a shallow replace (filter, remove). `createStore`,
  `reconcile`, `snapshot` come from `solid-js`.
- **`classList`** → `class={["base", { on: on() }]}`; never a class string built with
  `join` or a template literal.
- **Attribute and event names** → lowercase HTML attributes (`tabindex`, `readonly`);
  handlers camelCase (`onClick`, `onInput` for each keystroke, `onChange` on commit). A
  lowercase `onclick` is an attribute now. `on:`, `use:`, `attr:`, `bool:` and `classList`
  are compile errors; native listener options go in a ref:
  `ref={(el) => el.addEventListener("click", f, { capture: true })}`. Delegated events
  listen on the island's root, so `stopPropagation()` in `onClick` keeps an event in it.
- **A handler chosen by a condition** (`onClick={c() ? a : b}`) binds once → decide inside:
  `onClick={(e) => (c() ? a : b)(e)}`. Call the current prop inside a handler:
  `() => props.onPick?.(x)`.
- **`props.children` read more than once** → `const resolved = children(() =>
  props.children)`.
- **Inputs are not strictly controlled**: `value={x()}` writes when the binding re-runs,
  and any other dynamic attribute of the same template re-runs it. Keep typing in a draft
  signal set on `onInput`; when a handler rejects input, also set
  `e.currentTarget.value = next`.
- **Context** → `<Ctx value={v}>` is the provider; `createContext<T>()` without a default
  throws outside it, so no wrapper hook. Context ends at the island: to share state between
  islands, export a signal or store from a `.tsx` module.
- **Work after `await` or in `setTimeout`** → no owner and no tracking there. Read before
  awaiting, or capture `getOwner()` and use `runWithOwner`. A `createRoot` inside an owner
  is disposed with it; `runWithOwner(null, …)` detaches one.

## Inside an island

- **Every island is `client:only="solid-js"`.** It never renders on the server and never
  hydrates, so browser APIs may be read in a handler or `onSettled`, and the build needs no
  Node-side rendering. Give each one a `slot="fallback"` child: what shows before it loads
  and with scripts off. Only the framework's `@paidia/solid` components may draw a
  playground inside it.
- **The framework's components are wrappers of its elements.** `Playground` takes `value`
  (or `defaultValue`, for a program the reader then edits) and `onChange(value, detail)`.
  Two views of one playground bind by id: `<PlaygroundOutput htmlFor="id">` (see
  `src/islands/Slides.tsx`); to read its model, `const [model, ref] = createElementPlayground()`
  and `ref={ref}`. A page that only shows a playground needs no island: write the element
  (`components/Pg.astro`).
- **No JSX at module scope.** Make elements in the component's body, or in a function the
  render calls.
- **No `style` prop.** The page's policy forbids `style` attributes and the
  `no-style-attributes` check fails the build. State goes into `data-*` and `aria-*`
  attributes for CSS to draw and tests to read; a live value goes through the CSSOM in an
  effect: `createEffect(() => v(), (x) => el.style.setProperty("--n", String(x)))`.
- **Animation** is `element.animate()` or a CSS transition, after checking
  `prefers-reduced-motion`.
- **Every island gets a Playwright test that drives its interaction** (`tests/`): these
  bugs show only at runtime. A Solid dev diagnostic code in the console is a bug.

## Types

- **Components:** `Component<P>`, `ParentComponent<P>`, `VoidComponent<P>` from
  `solid-js`; DOM types (`JSX`, `ComponentProps<"button">`) come from `@solidjs/web`.
- **Signals and handlers:** `Accessor<T>`, `Setter<T>`, and
  `JSX.EventHandler<HTMLInputElement, InputEvent>`, or an inline handler for inference.

## What Biome catches, and what it misses

- **It fails a `.tsx` on:** a destructured props parameter; a bare `.map` in JSX children;
  `className` and `htmlFor`; the same identifier spread twice.
- **It misses:** reads at the top of a body, a signal read right after its setter, writes in
  owned scope and every effect habit. The skills' diagnostics and the list above cover those.
- **`.ts` and `.astro` files may not import `solid-js` or `@solidjs/*`:** Solid code lives in
  `.tsx`, where this rule loads.
