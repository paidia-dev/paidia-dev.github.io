// The playgrounds' buttons are `<button commandfor="id" command="--run">`: the
// element listens for the browser's `command` event. A browser without invoker
// commands fires none, so there the same buttons call the element's methods.
const supported = "commandForElement" in HTMLButtonElement.prototype;

interface Controllable extends HTMLElement {
  run?: () => unknown;
  activate?: () => unknown;
  stop?: () => unknown;
  reset?: () => unknown;
}

if (!supported) {
  document.addEventListener("click", (event) => {
    const button =
      event.target instanceof Element ? event.target.closest("button[commandfor]") : null;
    if (!button) return;
    const target = document.getElementById(
      button.getAttribute("commandfor") ?? "",
    ) as Controllable | null;
    const command = button.getAttribute("command");
    if (target instanceof HTMLDialogElement) {
      if (command === "show-modal") target.showModal();
      else if (command === "close") target.close();
      return;
    }
    if (!target || !command?.startsWith("--")) return;
    const method = command.slice(2) as "run" | "activate" | "stop" | "reset";
    void Promise.resolve(target[method]?.()).catch(() => undefined);
  });
}
