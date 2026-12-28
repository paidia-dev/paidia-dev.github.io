## Your first exercise

Put the tests in a template beside the code. In Python, a test is a function whose name starts with `test_`.

```html index.html
<paidia-playground language="python">
  <pre><code>def leap(year):
    return year % 4 == 0 and year % 100 != 0</code></pre>
  <template data-tests>
def test_2024():
    assert leap(2024)
def test_1900():
    assert not leap(1900)
def test_2000():
    assert leap(2000)
  </template>
</paidia-playground>
```

## Try it

[An exercise that checks itself](/examples/an-exercise-that-checks-itself/)

## Hints and the solution

The reader opens hints one at a time, in your order. The solution appears as the lines that it changes in their code.

```html [HTML]
<template data-hint>What is special about a year
  that 400 divides?</template>
<template data-solution>
def leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
</template>
```

````md [Markdown]
```python hint
What is special about a year that 400 divides?
```

```python solution
def leap(year):
    return year % 4 == 0 and (year % 100 != 0 or year % 400 == 0)
```
````

| | |
|---|---|
| `data-tests` | Hidden tests. They add the Check button. |
| `data-hint` | One hint, in Markdown. Write several for several hints. |
| `data-solution` | The code of the solution. |
| `data-setup` | Code that runs first. It is folded away. |

## When all tests pass

Your page can react, for example by showing the next task.

```js lesson.js
exercise.addEventListener("playground-items", ({ detail }) => {
  if (detail.checks?.ok) next.hidden = false;
});
```

## Check your exercises

The build can run every exercise. It stops if a solution fails its own tests.

```sh
npx paidia pages dist playgrounds
```

## What tests cannot do

> [!NOTE]
> The tests run in the reader's browser, and they are in the page's source. For a grade, send the code to your
> server and run the tests there.
