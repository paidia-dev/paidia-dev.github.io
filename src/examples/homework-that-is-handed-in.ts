import type { ExampleContent } from "../lib/example";

export const CODE = `# Homework 3: print the prime numbers below 50.
for n in range(2, 50):
    if n % 2 != 0:
        print(n, end=" ")`;

export default {
  description:
    "A form with a playground in it. The student writes a Python program, runs it and hands it in with their name.",
  tries: [
    ["pencil-line", "Correct the program and run it again: 9 and 15 are not prime"],
    ["send", "Enter a name and press Hand in: the form sends the program"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<form method="post" action="/hand-in">
  <label>Your name <input name="student" required></label>
  <paidia-playground id="homework" name="program" language="python" tabs="run">
    <pre><code>${CODE}</code></pre>
  </paidia-playground>
  <button>Hand in</button>
</form>`,
    },
    {
      name: "React",
      language: "tsx",
      code: `import { Playground } from "@paidia/react";
import { handIn } from "./actions.ts";
import { primes } from "./programs.ts";

export function Homework() {
  return (
    <form action={handIn}>
      <label>
        Your name <input name="student" required />
      </label>
      <Playground
        id="homework"
        name="program"
        language="python"
        tabs="run"
        defaultValue={primes}
      />
      <button>Hand in</button>
    </form>
  );
}`,
    },
    {
      name: "server.py",
      language: "python",
      code: `# The server's side, here with Flask
from flask import Flask, request

app = Flask(__name__)


@app.post("/hand-in")
def hand_in():
    student = request.form["student"]
    program = request.form["program"]
    # Keep both, and run your tests here.
    return "Thank you."`,
    },
  ],
  note: "This site has no server, so the page shows what yours would receive. For a grade, run the tests on your server.",
  docs: ["input-and-files", "exercises"],
} satisfies ExampleContent;
