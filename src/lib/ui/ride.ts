// The logo's brace rides through the front page once, when it opens: in from
// the left, up the ramp, back with a flip, and to its place. The letters above
// it rise as it passes. Only `transform` changes, so nothing is laid out again.
// With reduced motion it stands in its place.
const park = document.querySelector<HTMLElement>("[data-park]");
const rider = document.querySelector<HTMLElement>("[data-rider]");
const ramp = document.querySelector<HTMLElement>("[data-ramp]");
const letters = [...document.querySelectorAll<HTMLElement>("[data-letter]")];

if (park && rider && ramp) {
  let frame = 0;
  const place = (x: number, y: number, turn: number) => {
    rider.style.transform = `translate(${x}px, ${-y}px) rotate(${turn}deg)`;
  };
  const home = () =>
    Math.min(
      park.offsetWidth * 0.36,
      park.offsetWidth - ramp.offsetWidth - rider.offsetWidth * 1.4,
    );
  const settle = () => {
    cancelAnimationFrame(frame);
    for (const letter of letters) letter.style.transform = "";
    place(home(), 0, 0);
  };

  /** Seconds after the start of: the foot of the ramp, its top, the landing, the end. */
  const [FOOT, TOP, LANDING, END] = [1.3, 1.7, 2.5, 3.4];
  const STEEP = (62 * Math.PI) / 180;

  const roll = () => {
    settle();
    const width = rider.offsetWidth;
    const radius = ramp.offsetWidth;
    const start = park.offsetWidth - radius;
    const foot = start - width * 0.6;
    const landing = start - width * 1.6;
    const top = foot + radius * Math.sin(STEEP) * 0.86;
    const height = radius * (1 - Math.cos(STEEP));
    const rest = home();
    const middles = letters.map((letter) => {
      const { left, width: own } = letter.getBoundingClientRect();
      return left - park.getBoundingClientRect().left + own / 2;
    });
    const begin = performance.now();

    /** Where the brace is, how high, and how far it is turned. */
    const at = (t: number): [x: number, y: number, turn: number] => {
      if (t < FOOT) return [-width + (foot + width) * (t / FOOT), 0, 0];
      if (t < TOP) {
        const angle = ((t - FOOT) / (TOP - FOOT)) * STEEP;
        return [
          foot + radius * Math.sin(angle) * 0.86,
          radius * (1 - Math.cos(angle)),
          (-angle * 180) / Math.PI,
        ];
      }
      if (t < LANDING) {
        const part = (t - TOP) / (LANDING - TOP);
        const flight = 2.2 * part * (1 - part) * radius;
        return [
          top + (landing - top) * part,
          Math.max(0, height * (1 - part) + flight),
          -62 - 298 * part,
        ];
      }
      const part = (t - LANDING) / (END - LANDING);
      return [landing + (rest - landing) * (1 - (1 - part) ** 2), 0, 0];
    };

    const step = (now: number) => {
      const t = (now - begin) / 1000;
      if (t >= END) return settle();
      const [x, y, turn] = at(Math.max(0, t));
      place(x, y, turn);
      const low = y <= radius * 0.35;
      letters.forEach((letter, n) => {
        const away = Math.abs((middles[n] ?? 0) - (x + width / 2)) / (width * 1.25);
        const near = low ? Math.max(0, 1 - away) : 0;
        letter.style.transform = near
          ? `translateY(${-near * near * width * 0.24}px) scale(${1 - near * 0.05}, ${1 + near * 0.1})`
          : "";
      });
      frame = requestAnimationFrame(step);
    };
    frame = requestAnimationFrame(step);
  };

  settle();
  let wide = park.offsetWidth;
  new ResizeObserver(() => {
    if (park.offsetWidth === wide) return;
    wide = park.offsetWidth;
    settle();
  }).observe(park);
  if (!matchMedia("(prefers-reduced-motion: reduce)").matches) setTimeout(roll, 350);
}
