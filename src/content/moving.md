# Move from another tool

What stands in the place of the tool that you have now, how the code changes, and what the other tool does that Paidia
does not. What this page says of the others comes from their own documentation, read in December 2026.

| You have | Go to |
|---|---|
| code cells of a page on a Jupyter kernel | [Thebe](#thebe) |
| a notebook in the browser | [Jupyter and JupyterLite](#jupyter-and-jupyterlite) |
| Python in the browser, started by your own script | [Pyodide by hand](#pyodide-by-hand) |
| an editor and a program runner of your own | [Monaco or CodeMirror with a runner of your own](#monaco-or-codemirror-with-a-runner-of-your-own) |
| a React component that shows an app beside its code | [Sandpack](#sandpack) |

**Do this first:** [add Paidia to your site](https://paidia-dev.github.io/start/). In the examples below its files are
at `/paidia/`, and each page has these two lines in its head:

```html
<link rel="stylesheet" href="/paidia/element/static.css">
<script type="module" src="/paidia/element/define.js"></script>
```

You can move one page at a time.

## Thebe

Thebe makes the code cells of an HTML page run on a Jupyter kernel, by default on one that mybinder.org starts for the
reader. In its place stand playgrounds that share a session. The language runs in the reader's browser, so there is no
kernel to wait for and no server that has to be up.

Before:

```html
<script type="text/x-thebe-config">
  { bootstrap: true, requestKernel: true, binderOptions: { repo: "binder-examples/requirements" } }
</script>
<script src="https://unpkg.com/thebe@latest/lib/index.js"></script>

<pre data-executable="true" data-language="python">name = "Ada"</pre>
<pre data-executable="true" data-language="python">print("Hello,", name)</pre>
```

After:

```html
<paidia-playground id="name" language="python" session="page">
  <pre><code>name = "Ada"</code></pre>
</paidia-playground>
<paidia-playground id="hello" language="python" session="page" depends-on="name">
  <pre><code>print("Hello,", name)</code></pre>
</paidia-playground>
```

- **`session`** gives the cells one memory, and `depends-on` runs the earlier cell first where the reader has not. Python
  and OCaml have sessions. In the other languages `depends-on` alone runs both cells as one program
  ([Cells that build on earlier cells](https://github.com/paidia-dev/paidia/blob/main/docs/playgrounds.md#cells-that-build-on-earlier-cells)).
- **Output that you wrote into the page** (`data-output`) becomes `precompute`: the build runs the cells and writes what
  they print
  ([A notebook with its results in the page](https://github.com/paidia-dev/paidia/blob/main/docs/playgrounds.md#a-notebook-with-its-results-in-the-page)).

**What Thebe does and Paidia does not:**

- It takes any Jupyter kernel, with every package that a Binder repository installs. Paidia has [the languages of its
  list](https://github.com/paidia-dev/languages/blob/main/docs/languages.md) and the libraries that your site builds in.
- It shows Jupyter's interactive widgets. Paidia has none.
- Its programs run on a server, with that machine's memory and network. A playground's program has the browser's memory
  and no network. If a language needs a server, Paidia can run it
  [on one of yours](https://github.com/paidia-dev/paidia/blob/main/docs/remote.md), but not on Binder.

## Jupyter and JupyterLite

JupyterLite is JupyterLab as a site of files: its kernels run in the browser, as Paidia's languages do. The difference
is what the reader meets. JupyterLite gives them a whole workspace, or a REPL in a frame. Paidia puts cells into a page
that you write.

Before:

```html
<iframe
  src="https://example.org/lite/repl/index.html?kernel=python&amp;toolbar=1&amp;code=print(6*7)"
  width="100%"
  height="400"
></iframe>
```

After:

```html
<paidia-playground id="answer" language="python">
  <pre><code>print(6*7)</code></pre>
</paidia-playground>
```

- **A notebook becomes a page.** Its text is the page's text, and each cell is a playground in one session, as
  [above](#thebe). The value of a cell's last line is shown, as in Jupyter.
- **Paidia does not read `.ipynb` files.** `jupyter nbconvert --to markdown notebook.ipynb` writes a notebook as
  Markdown. In a site made from Markdown, turn each cell into a fence with the words `python playground session=page`.
  The site has to allow `session` first
  ([`allow` and `defaults`](https://github.com/paidia-dev/paidia/blob/main/docs/fences.md#allow-and-defaults)).
- **Exercises** have a form of their own: tests, hints and a solution go into the playground
  ([Exercises](https://github.com/paidia-dev/paidia/blob/main/docs/playgrounds.md#exercises)).

**What Jupyter and JupyterLite do and Paidia does not:**

- The reader makes, opens and saves notebooks and files, and adds cells of their own. On a page of Paidia the cells are
  yours, and the reader changes what is in them.
- `%pip install` takes a package while the notebook runs. In Paidia your site builds the libraries in: for Python these
  are NumPy, Pillow, Matplotlib and SymPy, and only
  [with Nix](https://github.com/paidia-dev/languages/blob/main/docs/nix.md#python).
- They show interactive widgets, and take JupyterLab's extensions.

## Pyodide by hand

Pyodide is Python, built for the browser. Paidia's Python is Pyodide too, so your programs meet the same Python. What
Paidia adds is all that stands around it: the editor, Run and Stop, errors marked at their line, a worker, and a
sandbox around the program.

Before:

```html
<textarea id="code">print(1 + 2)</textarea>
<button id="run">Run</button>
<pre id="printed"></pre>
<script src="https://cdn.jsdelivr.net/pyodide/v314.0.8/full/pyodide.js"></script>
<script type="module">
  const pyodide = await loadPyodide();
  const printed = document.querySelector("#printed");
  pyodide.setStdout({ batched: (line) => printed.append(line, "\n") });
  document.querySelector("#run").onclick = () => {
    pyodide.runPython(document.querySelector("#code").value);
  };
</script>
```

After:

```html
<paidia-playground id="sum" language="python">
  <pre><code>print(1 + 2)</code></pre>
</paidia-playground>
```

If your page needs what the program printed, ask the playground for it:

```js
import { itemsToText } from "/paidia/element/items.js";

const playground = await document.querySelector("#sum").ready;
document.querySelector("#own-button").onclick = async () => {
  const { outputs } = await playground.run("run");
  console.log(itemsToText(outputs.run.items)); // 3
};
```

- **You can delete** your worker, its messages, and the code that loads Python and shows its errors.
- **With a user interface of your own,** use the model alone, with no element on the page
  ([Playgrounds from a script](https://github.com/paidia-dev/paidia/blob/main/docs/model.md#a-first-run)).

**What Pyodide does and Paidia does not:**

- Python can reach your page through its module `js`, and your script can read Python's objects and hand it its own. In
  Paidia the program is shut off from the page: text and files go in, and what the program shows comes out.
- `micropip.install` and `loadPackage` fetch packages while the page runs. In Paidia there is no network, and your site
  [builds the libraries in](https://github.com/paidia-dev/languages/blob/main/docs/nix.md#python).

If Python is a part of your app and no reader writes programs, stay with Pyodide.

## Monaco or CodeMirror with a runner of your own

Monaco and CodeMirror are editors. What runs the text, stops it and shows the result is your code. Paidia is both
parts, and its editor is CodeMirror 6.

Before:

```js
const editor = monaco.editor.create(document.querySelector("#editor"), {
  value: "print(6 * 7)",
  language: "python",
});
document.querySelector("#run").onclick = async () => {
  // Your server, or your worker.
  const answer = await fetch("/run", { method: "POST", body: editor.getValue() });
  document.querySelector("#printed").textContent = await answer.text();
};
```

After:

```html
<paidia-playground id="answer" language="python">
  <pre><code>print(6 * 7)</code></pre>
</paidia-playground>
```

- **Your runner is for a language that Paidia does not have?** Then keep it, and make it a language package. The
  function that runs a program becomes the package's output
  ([A small language, whole](https://github.com/paidia-dev/paidia/blob/main/docs/guide.md#a-small-language-whole)):

  ```ts
  import { serve } from "@paidia/worker";
  import { evaluate } from "./my-language.ts";

  serve({
    name: "my-language",
    produce: {
      run({ document, print }) {
        print("stdout", evaluate(document.text));
        return "ok";
      },
    },
  });
  ```

- **Your runner is a server?** Paidia has one of its own, which runs each reader's program in a jail
  ([Running a remote](https://github.com/paidia-dev/paidia/blob/main/docs/remote.md)).
- **CodeMirror extensions** that you have go in through `editorExtensions`
  ([CodeMirror extensions](https://github.com/paidia-dev/paidia/blob/main/docs/elements.md#codemirror-extensions)).
- **You want only the editor?** Paidia can leave the rest out
  ([Only an editor](https://github.com/paidia-dev/paidia/blob/main/docs/playgrounds.md#only-an-editor)).

**What they do and Paidia does not:**

- Monaco is the editor of VS Code, with its commands and its programming interface. What you wrote for it has no place
  in Paidia and has to be written anew. Monaco does not support browsers on phones, and Paidia does.
- CodeMirror by itself lets you decide every part of the editor. In Paidia the keys, the search and the language's help
  are there already, and your extensions come after them.
- With either you can build an editor for many files. A playground shows one, with
  [files beside it](https://github.com/paidia-dev/paidia/blob/main/docs/playgrounds.md#files-beside-the-code) that the
  reader can unfold.

## Sandpack

Sandpack is a set of React components that show a JavaScript project beside the running app. It bundles the files in the
browser, takes packages from npm, and has templates for React, Vue, Svelte, Solid, Angular and others.

**For that use, stay with Sandpack.** Paidia does not show a running app: its JavaScript and TypeScript have a console
and no page, and its HTML and CSS are drawn without scripts. Paidia takes the place of Sandpack where a lesson is about
the language itself, or has languages other than JavaScript.

Before:

```jsx
import { Sandpack } from "@codesandbox/sandpack-react";

const code = "console.log([1, 2, 3].map((n) => n * n));";

export const Squares = () => (
  <Sandpack template="vanilla" files={{ "/index.js": code }} options={{ layout: "console" }} />
);
```

After:

```jsx
import { Playground } from "@paidia/react";

const code = "console.log([1, 2, 3].map((n) => n * n));";

export const Squares = () => <Playground id="squares" language="javascript" defaultValue={code} />;
```

- **In another framework** there is a component too: for Preact, Vue, Svelte, Solid and Angular
  ([The same in the others](https://github.com/paidia-dev/paidia/blob/main/docs/frameworks.md#the-same-in-the-others)).
- **Tests** go into the playground as an exercise's tests, written for `node:test`.

**What Sandpack does and Paidia does not:**

- It shows the app, and shows it again as the reader types.
- It takes the packages that the page names from npm. In Paidia your site
  [builds them in](https://github.com/paidia-dev/languages/blob/main/docs/nix.md#javascript-and-typescript).
- It has a file explorer and tabs for the files of a project, and it runs Node.js projects.
