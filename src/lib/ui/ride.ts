// The logo's brace rides through the front page once, when it opens, and again
// when it is pressed: out of the ramp with one of its tricks, back down, and to
// its place (ride-motion.ts). The letters above it make room as it passes. One
// ride in eight is a rare one: it flies over the headline, with effects
// (ride-effects.ts). The browser plays all of it as animations of `transform`
// and `opacity`, so it stays smooth while the playgrounds load. With reduced
// motion the brace stands in its place and is no button.
import { effects } from "./ride-effects.ts";
import {
  contour,
  type Moment,
  type Park,
  RARE,
  ride,
  seconds,
  TRICKS,
  type TrickName,
} from "./ride-motion.ts";

/** How likely a ride is the rare one. */
const RARELY = 1 / 8;

const park = document.querySelector<HTMLElement>("[data-park]");
const rider = document.querySelector<HTMLElement>("[data-rider]");
const deck = document.querySelector<SVGElement>("[data-deck]");
const wheels = document.querySelector<SVGElement>("[data-wheels]");
const brace = document.querySelector<SVGElement>("[data-brace]");
const edge = document.querySelector<SVGElement>("[data-contour]");
const ramp = document.querySelector<HTMLElement>("[data-ramp]");
const letters = [...document.querySelectorAll<HTMLElement>("[data-letter]")];
const lights = [...document.querySelectorAll<HTMLElement>("[data-light]")];

if (park && rider && deck && wheels && brace && edge && ramp) {
  let running: Animation[] = [];
  const pen = document.createElement("canvas").getContext("2d");
  const measure = (): Park => {
    const { left, bottom } = park.getBoundingClientRect();
    if (pen && letters[0]) pen.font = getComputedStyle(letters[0]).font;
    return {
      width: park.offsetWidth,
      ramp: ramp.offsetWidth,
      rider: rider.offsetWidth,
      home: rider.offsetLeft + rider.offsetWidth / 2,
      letters: letters.map((letter) => {
        const box = letter.getBoundingClientRect();
        const half = box.width / 2;
        // Its ink: the box has room for every letter, down to the tail of a "y".
        const ink = pen?.measureText(letter.textContent ?? "");
        const line = ink ? ink.fontBoundingBoxAscent - ink.fontBoundingBoxDescent : 0;
        const base = bottom - (box.top + box.height / 2 + line / 2);
        return {
          middle: box.left - left + half,
          half,
          low: base - (ink?.actualBoundingBoxDescent ?? 0),
          high: base + (ink?.actualBoundingBoxAscent ?? 0),
        };
      }),
      room: bottom + scrollY,
    };
  };

  /** One of the tricks, by chance, but never the same twice in a row. */
  let last: TrickName | undefined;
  const trick = () => {
    const others = TRICKS.filter((name) => name !== last && name !== RARE);
    const rare = last !== RARE && Math.random() < RARELY;
    last = rare ? RARE : (others[Math.floor(Math.random() * others.length)] ?? "turn");
    return last;
  };

  /** The specks of a rare ride, on a layer of their own that goes with the last of them. */
  const show = (place: Park, moments: readonly Moment[], duration: number): Animation[] => {
    const specks = effects(place, moments);
    if (specks.length === 0) return [];
    const each = duration / (moments.length - 1);
    const layer = document.createElement("div");
    layer.className = "effects";
    layer.setAttribute("aria-hidden", "true");
    const playing = specks
      .filter(({ frames }) => frames.length > 1)
      .map(({ kind, text, colour, size, from, frames }) => {
        const speck = document.createElement("span");
        speck.className = `${kind} colour-${colour}`;
        speck.textContent = text;
        speck.style.setProperty("--size", `${size}px`);
        layer.append(speck);
        return () =>
          speck.animate(
            frames.map(({ x, y, turn, scale, opacity }) => ({
              opacity,
              transform: `translate(${x}px, ${-y}px) translate(-50%, 50%) rotate(${turn}deg) scale(${scale})`,
            })),
            { delay: from * each, duration: (frames.length - 1) * 2 * each },
          );
      });
    park.prepend(layer);
    const animations = playing.map((play) => play());
    Promise.allSettled(animations.map(({ finished }) => finished)).then(() => layer.remove());
    // The sun or the moon feels the landing.
    const landing = moments.findLastIndex(({ over }) => over) * each;
    const shaken = Array.from({ length: 31 }, (_, n) => {
      const swing = 0.07 * Math.exp(-n / 6) * Math.sin((n / 30) * 6 * Math.PI);
      return { scale: `${1 + swing} ${1 - swing}` };
    });
    for (const light of lights)
      animations.push(light.animate(shaken, { delay: landing + 120, duration: 900 }));
    return animations;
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
    const pose = ({ apart, lean, bend, body }: Moment) =>
      `translateY(${-apart / 2}px) rotate(${lean}deg) scale(${(1 + bend * 0.4) * body}, ${1 - bend})`;
    running = [
      play(
        rider,
        ({ x, y, turn, face }) => `translate(${x}px, ${-y}px) rotate(${turn}deg) scaleX(${face})`,
      ),
      play(deck, (moment) => `translateY(${moment.apart / 2}px) scaleY(${moment.deck})`),
      play(wheels, (moment) => `translateY(${moment.apart / 2}px) scaleY(${moment.wheels})`),
      play(brace, pose),
      play(edge, pose),
      edge.animate({ opacity: contour(place, moments) }, timing),
      ...letters.map((letter, n) =>
        play(letter, ({ letters: heights }) => {
          const up = heights[n] ?? 0;
          const part = up / place.rider;
          return `translateY(${-Math.max(0, up)}px) scale(${1 - part * 0.2}, ${1 + part * 0.4})`;
        }),
      ),
      ...show(place, moments, timing.duration),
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
