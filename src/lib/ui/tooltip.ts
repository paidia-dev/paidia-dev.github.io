// One tooltip for the page, for every element with `data-tip`: after a moment
// under the mouse, at once on keyboard focus, and on a press where the element
// has `data-tap` (what a phone needs). It can be hovered, and Escape closes it.
// A popover, so nothing cuts it off.
const tip = document.createElement("div");
tip.className = "tooltip";
tip.id = "tooltip";
tip.popover = "manual";
tip.setAttribute("role", "tooltip");
document.body.append(tip);

let owner: HTMLElement | undefined;
/** Where the owner stood when its tooltip opened. */
let stood = 0;
let timer: ReturnType<typeof setTimeout> | undefined;

const ownerOf = (target: EventTarget | null) =>
  target instanceof Element ? target.closest<HTMLElement>("[data-tip]") : null;

function close() {
  clearTimeout(timer);
  owner?.removeAttribute("aria-describedby");
  owner = undefined;
  tip.hidePopover();
}

function open(element: HTMLElement) {
  if (owner === element) return;
  close();
  owner = element;
  tip.textContent = element.dataset["tip"] ?? "";
  if (tip.textContent !== element.getAttribute("aria-label"))
    element.setAttribute("aria-describedby", tip.id);
  tip.classList.toggle("on-ground", element.closest(".ground") !== null);
  tip.showPopover();
  const at = element.getBoundingClientRect();
  stood = at.top;
  const { width, height } = tip.getBoundingClientRect();
  const left = at.left + at.width / 2 - width / 2;
  const above = at.top - height - 8;
  tip.style.left = `${Math.max(12, Math.min(document.documentElement.clientWidth - width - 12, left))}px`;
  tip.style.top = `${above > 4 ? above : at.bottom + 8}px`;
}

document.addEventListener("pointerover", (event) => {
  const element = ownerOf(event.target);
  clearTimeout(timer);
  if (element && event.pointerType !== "touch") timer = setTimeout(open, 250, element);
  else if (owner && !(event.target instanceof Node && tip.contains(event.target)))
    timer = setTimeout(close, 120);
});
document.addEventListener("focusin", (event) => {
  const element = ownerOf(event.target);
  if (element?.matches(":focus-visible")) open(element);
  else close();
});
document.addEventListener("click", (event) => {
  const element = ownerOf(event.target);
  if (element?.dataset["tap"] !== undefined) {
    close();
    open(element);
  } else if (!(event.target instanceof Node && tip.contains(event.target))) close();
});
document.addEventListener("keydown", (event) => {
  if (event.key === "Escape") close();
});
// The event of a scroll that ended before the press comes after it, and moves nothing.
addEventListener(
  "scroll",
  () => {
    if (owner && Math.abs(owner.getBoundingClientRect().top - stood) > 2) close();
  },
  { passive: true },
);
