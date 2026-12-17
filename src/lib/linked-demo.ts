// Buttons that mark parts of the code from outside the playground (the
// `marks` feature of its model: `mark(ranges)`, offsets into the code), and a
// dialog that holds an output pane. The outputs link to the code by
// themselves; this is the page's own say in what is marked.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

const editor = document.querySelector<PaidiaPlaygroundElement>("#linked-code");

function rangesFor(what: string): { from: number; to: number }[] | null {
  if (!editor) return null;
  const code = editor.value;
  const turnstile = code.indexOf("|-");
  if (turnstile < 0) return null;
  if (what === "premises") return [{ from: 0, to: code.slice(0, turnstile).trimEnd().length }];
  if (what === "conclusion")
    return [
      {
        from:
          turnstile +
          2 +
          (code.slice(turnstile + 2).length - code.slice(turnstile + 2).trimStart().length),
        to: code.trimEnd().length,
      },
    ];
  return null;
}

async function mark(what: string) {
  if (!editor) return;
  const marks = await (await editor.ready).feature("marks");
  marks.mark(rangesFor(what), { scroll: false });
}

for (const button of document.querySelectorAll<HTMLButtonElement>("[data-mark]")) {
  button.addEventListener("click", () => {
    const what = button.dataset["mark"] ?? "";
    for (const other of document.querySelectorAll<HTMLButtonElement>("[data-mark]"))
      other.setAttribute("aria-pressed", other === button && what !== "none" ? "true" : "false");
    void mark(what);
  });
}
