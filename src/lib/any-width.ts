// The "Any width" demo: buttons set the frame's width by a class (the policy
// forbids a style attribute), and the width the frame has, whether from a button or
// from dragging its corner, is shown in CSS pixels in a polite live region.
const frame = document.querySelector<HTMLElement>("#resizable");
const readout = document.querySelector<HTMLElement>("#frame-width");
const buttons = [...document.querySelectorAll<HTMLButtonElement>("#widths button[data-width]")];

if (frame && readout) {
  for (const button of buttons) {
    button.addEventListener("click", () => {
      const width = button.dataset["width"] ?? "full";
      for (const other of buttons) other.setAttribute("aria-pressed", String(other === button));
      frame.className = `frame w-${width}`;
    });
  }
  let timer: ReturnType<typeof setTimeout> | undefined;
  new ResizeObserver(() => {
    // Dragging fires many times: announce the width once it settles.
    clearTimeout(timer);
    timer = setTimeout(() => {
      readout.textContent = String(Math.round(frame.getBoundingClientRect().width));
    }, 200);
  }).observe(frame);
  readout.textContent = String(Math.round(frame.getBoundingClientRect().width));
}
