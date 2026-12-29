// A chart that the reader turns by dragging: the page writes the two angles of the view into the
// program (`theta` and `phi` of R's `persp`), and R draws it again. A drawing takes R some 40 ms, and its image
// is empty until it has loaded, so while the chart turns the page shows a copy of the last whole one in its place.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";
import { follow } from "./follow.ts";

/** Degrees for each pixel of a drag. */
const SPEED = 0.6;

/** The program with the view turned by `dx` and `dy` pixels. */
export function turned(program: string, dx: number, dy: number): string {
  return program
    .replace(/\btheta = (-?\d+)/, (_, theta) => {
      const angle = Math.round(Number(theta) + dx * SPEED) % 360;
      return `theta = ${angle < 0 ? angle + 360 : angle}`;
    })
    .replace(/\bphi = (-?\d+)/, (_, phi) => {
      const angle = Math.round(Number(phi) + dy * SPEED);
      return `phi = ${Math.min(90, Math.max(0, angle))}`;
    });
}

/** The picture that `playground` shows. */
function pictureOf(playground: PaidiaPlaygroundElement): HTMLImageElement | undefined {
  const images =
    playground.shadowRoot?.querySelectorAll<HTMLImageElement>("img[part~=item-svg]") ?? [];
  return [...images].find((image) => image.offsetHeight > 0);
}

/** Puts a copy of each picture of `playground` into `room`, over the picture, as soon as it has loaded. */
function copyPictures(playground: PaidiaPlaygroundElement, room: HTMLElement) {
  // While the event goes down to the image: once it is there, Paidia gives up the image's address.
  playground.shadowRoot?.addEventListener(
    "load",
    async ({ target }) => {
      const image = pictureOf(playground);
      if (!image || target !== image) return;
      const copy = new Image();
      copy.alt = "";
      copy.src = image.currentSrc;
      const [from, to] = [room.getBoundingClientRect(), image.getBoundingClientRect()];
      copy.style.left = `${to.left - from.left}px`;
      copy.style.top = `${to.top - from.top}px`;
      copy.style.width = `${to.width}px`;
      copy.style.height = `${to.height}px`;
      await copy.decode().then(
        () => room.replaceChildren(copy),
        () => undefined,
      );
    },
    true,
  );
}

/** Lets a drag on the picture turn the chart of `playground`; `room` is an empty element of the page that covers it, for its copy. */
export function turnChart(playground: PaidiaPlaygroundElement, room: HTMLElement) {
  const show = follow(playground, () => {
    const image = pictureOf(playground);
    return !image || (image.complete && image.naturalWidth > 0);
  });
  let start: { x: number; y: number; program: string } | undefined;
  const host: HTMLElement = playground;
  void playground.ready.then(() => copyPictures(playground, room));

  const onPicture = (event: PointerEvent) =>
    event.composedPath().some((node) => node instanceof Element && node.matches("[part~=output]"));

  host.addEventListener("pointerdown", (event) => {
    if (event.button !== 0 || !onPicture(event)) return;
    start = { x: event.clientX, y: event.clientY, program: playground.value };
    host.setPointerCapture(event.pointerId);
    event.preventDefault();
  });
  host.addEventListener("pointermove", (event) => {
    if (!start) return;
    show(turned(start.program, event.clientX - start.x, event.clientY - start.y));
  });
  const stop = () => {
    start = undefined;
  };
  host.addEventListener("pointerup", stop);
  host.addEventListener("pointercancel", stop);
}
