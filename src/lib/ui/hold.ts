// A playground keeps its height while it is drawn (docs/stack-spec.md 5.10). Its element takes the
// place of the page's own code a moment before its editor and its results stand there, and would be
// lower in between, so what is below it would jump up and back.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

const wait = (ms: number) => new Promise((resolve) => setTimeout(resolve, ms));

/** Resolves once the editor stands there. */
async function edited(element: PaidiaPlaygroundElement): Promise<void> {
  await customElements.whenDefined("paidia-playground");
  const playground = await element.ready;
  const editor = new Promise<void>((resolve) => {
    const look = () => {
      if (!playground.state.editorReady) return;
      off();
      resolve();
    };
    const off = playground.subscribe(look);
    look();
  });
  await Promise.race([editor, wait(3000)]);
}

/** Keeps the height until the playground has it by itself, and at most a second after its editor. */
async function hold(element: PaidiaPlaygroundElement): Promise<void> {
  const { height } = element.getBoundingClientRect();
  if (height === 0 || element.matches(":state(mounted)")) return;
  const done = new AbortController();
  const { signal } = done;
  const keep = () => {
    element.style.height = `${height}px`;
  };
  const release = () => {
    done.abort();
    element.style.height = "";
  };
  // On a page of another width it is as high as it likes.
  const width = innerWidth;
  addEventListener("resize", () => innerWidth !== width && release(), { signal });
  addEventListener("beforeprint", release, { signal });
  keep();
  await edited(element).catch(release);
  for (let round = 0; !signal.aborted && round < 20; round++) {
    // Nothing is painted between these lines.
    element.style.height = "";
    if (Math.abs(element.getBoundingClientRect().height - height) < 1) break;
    keep();
    await wait(50);
  }
  release();
}

// Paidia loads a playground when it is this near.
const near = new IntersectionObserver(
  (entries) => {
    for (const { target, isIntersecting } of entries) {
      if (!isIntersecting) continue;
      near.unobserve(target);
      hold(target as PaidiaPlaygroundElement);
    }
  },
  { rootMargin: "100%" },
);
for (const element of document.querySelectorAll("paidia-playground")) near.observe(element);
