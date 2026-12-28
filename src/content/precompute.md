## Mark a playground

Write `precompute` on a playground. The build then runs it once and puts what it shows into the page.

```html [HTML]
<paidia-playground language="python" precompute>
  <pre><code>print([n * n for n in range(6)])</code></pre>
</paidia-playground>
```

````md [Markdown]
```python playground precompute
print([n * n for n in range(6)])
```
````

After your site is built, run one command on it. `dist` stands for the built site, and `playgrounds` for the directory
with the languages ([Build the languages](/docs/building/)):

```sh
npx paidia pages dist playgrounds
```

The reader sees the result at once, also without scripts. The language is downloaded only when they press Run.

With [Astro](/docs/astro/) you need no command: its build does the same. `precompute: "all"` in the integration's
options marks every playground of the site.
