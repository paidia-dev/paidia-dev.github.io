// The stand-in for the server of the homework: the form is not sent, and the
// page shows the fields that a server would get.
import { announce } from "./live.ts";

const form = document.querySelector<HTMLFormElement>("[data-hand-in]");
const server = document.querySelector<HTMLElement>("[data-server]");
form?.addEventListener("submit", (event) => {
  event.preventDefault();
  if (!server) return;
  for (const [name, value] of new FormData(form)) {
    const field = server.querySelector(`[data-field="${CSS.escape(name)}"]`);
    if (field) field.textContent = String(value);
  }
  for (const part of server.querySelectorAll<HTMLElement>("p, dl"))
    part.hidden = part.matches("[data-waiting]");
  announce("Handed in. The page shows what a server would get.");
});
