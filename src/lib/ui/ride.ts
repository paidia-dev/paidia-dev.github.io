// The logo's brace rides through the front page once, when it opens, and again
// when it is pressed: out of the ramp with one of its tricks, back down, and to
// its place (ride-motion.ts). The letters above it make room as it passes. The
// browser plays the ride as animations of `transform`, so it stays smooth while
// the playgrounds load. With reduced motion the brace stands in its place and
// is no button.
import { type Moment, type Park, ride, seconds, TRICKS, type TrickName } from "./ride-motion.ts";

const park = document.querySelector<HTMLElement>("[data-park]");
const rider = document.querySelector<HTMLElement>("[data-rider]");
const deck = document.querySelector<SVGElement>("[data-deck]");
const wheels = document.querySelector<SVGElement>("[data-wheels]");
const brace = document.querySelector<SVGElement>("[data-brace]");
const ramp = document.querySelector<HTMLElement>("[data-ramp]");
const letters = [...document.querySelectorAll<HTMLElement>("[data-letter]")];

if (park && rider && deck && wheels && brace && ramp) {
  let running: Animation[] = [];
  const measure = (): Park => {
    const { left } = park.getBoundingClientRect();
    return {
      width: park.offsetWidth,
      ramp: ramp.offsetWidth,
      rider: rider.offsetWidth,
      home: rider.offsetLeft + rider.offsetWidth / 2,
      letters: letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        return box.left - left + box.width / 2;
      }),
    };
  };

  /** One of the tricks, by chance, but never the same twice in a row. */
  let last: TrickName | undefined;
  const trick = () => {
    const others = TRICKS.filter((name) => name !== last);
    last = others[Math.floor(Math.random() * others.length)] ?? "turn";
    return last;
  };

  const start = (from: "outside" | "rest") => {
    if (running.some((animation) => animation.playState === "running")) return;
    const place = measure();
    const moments = ride(place, from, trick());
    const timing = { duration: seconds(moments) * 1000, easing: "linear" };
    const play = (element: Element, transform: (moment: Moment) => string) =>
      element.animate(
        moments.flatMap((moment, n) => {
          const offset = n / (moments.length - 1);
          const { face, turn } = moments[n - 1] ?? moment;
          const now = { offset, transform: transform(moment) };
          const around = 360 * Math.round((moment.turn - turn) / 360);
          if (face * moment.face > 0 && around === 0) return now;
          // Its other side shows at once: between the two it would have no width. So does the end
          // of a somersault: the browser would turn it all the way back.
          const before = { ...moment, turn: moment.turn - around };
          before.face = Math.sign(face) * Math.abs(moment.face);
          return [{ offset, transform: transform(before) }, now];
        }),
        timing,
      );
    running = [
      play(
        rider,
        ({ x, y, turn, face }) => `translate(${x}px, ${-y}px) rotate(${turn}deg) scaleX(${face})`,
      ),
      play(deck, (moment) => `translateY(${moment.apart / 2}px) scaleY(${moment.deck})`),
      play(wheels, (moment) => `translateY(${moment.apart / 2}px) scaleY(${moment.wheels})`),
      play(
        brace,
        ({ apart, lean, bend, body }) =>
          `translateY(${-apart / 2}px) rotate(${lean}deg) scale(${(1 + bend * 0.4) * body}, ${1 - bend})`,
      ),
      ...letters.map((letter, n) =>
        play(letter, ({ letters: heights }) => {
          const up = heights[n] ?? 0;
          const part = up / place.rider;
          return `translateY(${-up}px) scale(${1 - part * 0.2}, ${1 + part * 0.4})`;
        }),
      ),
    ];
    rider.classList.add("seen");
  };

  if (matchMedia("(prefers-reduced-motion: reduce)").matches) rider.classList.add("seen");
  else {
    rider.inert = false;
    rider.addEventListener("click", () => start("rest"));
    // In a tab in the background it waits in its place until somebody looks.
    if (document.visibilityState === "visible") setTimeout(start, 350, "outside");
    else {
      rider.classList.add("seen");
      document.addEventListener("visibilitychange", () => setTimeout(start, 350, "rest"), {
        once: true,
      });
    }
  }

  // Another width is another ride: the brace stands in its place at once.
  let wide = park.offsetWidth;
  new ResizeObserver(() => {
    if (park.offsetWidth === wide) return;
    wide = park.offsetWidth;
    for (const animation of running) animation.cancel();
  }).observe(park);
}
