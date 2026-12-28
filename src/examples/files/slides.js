const deck = document.querySelector(".deck");
const slides = deck.querySelector(".slides");
const place = deck.querySelector("output");
const last = slides.children.length - 1;

const shown = () => Math.round(slides.scrollLeft / slides.clientWidth);
const go = (slide) => slides.scrollTo({ left: slide * slides.clientWidth });
const act = {
  back: () => go(shown() - 1),
  next: () => go(shown() + 1),
  full: () => (document.fullscreenElement ? document.exitFullscreen() : deck.requestFullscreen()),
};

deck.addEventListener("click", (event) => act[event.target.closest("[data-act]")?.dataset.act]?.());
deck.addEventListener("keydown", (event) => {
  if (event.target.closest("paidia-playground")) return; // its keys are the editor's
  if (event.key === "PageDown" || event.key === "ArrowRight") act.next();
  else if (event.key === "PageUp" || event.key === "ArrowLeft") act.back();
  else return;
  event.preventDefault();
});
slides.addEventListener("scroll", () => {
  place.textContent = `${shown() + 1} of ${last + 1}`;
  deck.querySelector("[data-act=back]").ariaDisabled = String(shown() === 0);
  deck.querySelector("[data-act=next]").ariaDisabled = String(shown() === last);
});
