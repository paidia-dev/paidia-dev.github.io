// The front page's playgrounds are ready before the reader touches them. One marked `autorun` runs once it
// comes near the window. Then an exercise is checked, its language server starts, and the other tabs of its
// group fetch their languages. One that has nothing to run starts once it is seen.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

/** A tab whose language is larger waits until it is opened. */
const LARGE = ["rocq"];

const all = [...document.querySelectorAll<PaidiaPlaygroundElement>("main paidia-playground")];

const seen = new IntersectionObserver(
  (entries) => {
    for (const { isIntersecting, target } of entries) {
      if (!isIntersecting) continue;
      seen.unobserve(target);
      const playground = target.querySelector<PaidiaPlaygroundElement>("[data-real] > *") ?? target;
      void (playground as PaidiaPlaygroundElement).activate();
    }
  },
  { rootMargin: "50%" },
);

for (const playground of all) {
  if (!playground.hasAttribute("autorun")) {
    seen.observe(playground.closest("[data-help]") ?? playground);
    continue;
  }
  playground.addEventListener(
    "playground-items",
    async () => {
      // The check needs no language server, so the reader does not wait for one.
      if (playground.querySelector("template[data-tests]")) await playground.run("check");
      await playground.activate();
      for (const other of playground
        .closest("paidia-tabs")
        ?.querySelectorAll<PaidiaPlaygroundElement>("paidia-playground") ?? [])
        if (other !== playground && !LARGE.includes(other.getAttribute("language") ?? ""))
          other.setAttribute("preload", "files");
    },
    { once: true },
  );
}
