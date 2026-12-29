import { expect, test } from "vitest";
import { contour, type Moment, type Park, RARE, ride, seconds, TRICKS } from "./ride-motion.ts";

const between = (least: number, value: number, most: number) =>
  Math.min(most, Math.max(least, value));
/** The place on a page of this width, with the sizes of components/home/Hero.astro. */
const parkOf = (width: number): Park => {
  const rider = Math.min(width * 0.16, between(62, width * 0.065, 104));
  const ramp = Math.min(width * 0.165, between(64, width * 0.1, 144));
  const left = Math.min(width * 0.36, width - ramp - 1.4 * rider);
  const letters = [0.1, 0.5, 0.9].map((part) => ({
    middle: width * part,
    half: 0.4 * rider,
    low: 1.4 * rider,
    high: 2.2 * rider,
  }));
  return { width, ramp, rider, home: left + rider / 2, letters, room: ramp + 2.2 * rider };
};

test("every trick flies out of the ramp, comes back looking left, and ends in its place", () => {
  for (const width of [320, 390, 1000, 1440, 3000])
    for (const from of ["outside", "rest"] as const)
      for (const trick of TRICKS) {
        const what = `${trick} at ${width} from ${from}`;
        const park = parkOf(width);
        const moments = ride(park, from, trick);
        expect(seconds(moments), what).toBeLessThan(5);
        expect(Math.max(...moments.map(({ y }) => y)), what).toBeGreaterThan(park.ramp);
        expect(Math.min(...moments.map(({ y }) => y)), what).toBeGreaterThanOrEqual(0);

        // On the way back it rolls on the level, upright, and looks to the left.
        const top = moments.findIndex(({ y }) => y > park.ramp);
        const level = moments.slice(top).find(({ y }) => y === 0) as Moment;
        expect(level.x, what).toBeGreaterThan(0);
        expect(level.face, what).toBe(-1);
        expect(level.turn, what).toBeCloseTo(0);
        expect([level.apart, level.wheels], what).toEqual([0, 1]);

        // Its last step is one that nobody sees.
        const last = moments.at(-2) as Moment;
        expect(moments.at(-1), what).toMatchObject({ x: 0, y: 0, turn: 0, face: 1, lean: 0 });
        expect(Math.hypot(last.x, last.y), what).toBeLessThan(0.5);
        expect(last.face, what).toBe(1);
      }
});

test("the contour shows before the letters, and not at rest or on the level below them", () => {
  for (const width of [390, 1440]) {
    const park = parkOf(width);
    for (const trick of TRICKS) {
      const what = `${trick} at ${width}`;
      const moments = ride(park, "rest", trick);
      const shown = contour(park, moments);
      expect(shown, what).toHaveLength(moments.length);
      expect([shown[0], shown.at(-1)], what).toEqual([0, 0]);
      if (trick === RARE) expect(Math.max(...shown), what).toBe(1);
      // It comes and goes softly.
      const steps = shown.slice(1).map((now, n) => Math.abs(now - (shown[n] as number)));
      expect(Math.max(...steps), what).toBeLessThan(0.1);
    }
  }
});
