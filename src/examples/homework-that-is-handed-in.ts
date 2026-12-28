import type { ExampleContent } from "../lib/example";

export const CODE = "# Print even numbers up to 20.";

export default {
  description:
    "A form with a playground in it. The student writes and runs a Python program, then hands it in with their name.",
  tries: [
    ["pencil-line", "Write the program, and run it as often as you like"],
    ["send", "Hand in sends it like any other field of the form"],
  ],
  sources: [
    {
      name: "HTML",
      language: "html",
      code: `<form method="post" action="/hand-in">
  <label>Your name <input name="student" required></label>
  <paidia-playground id="homework" name="program" language="python">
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
        defaultValue="${CODE}"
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
  note: "This site has no server, so the page shows what yours would get. For a grade, run the tests on your server.",
  docs: ["input-and-files", "exercises"],
} satisfies ExampleContent;
