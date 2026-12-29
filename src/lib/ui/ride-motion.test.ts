import { expect, test } from "vitest";
import { type Moment, type Park, ride, seconds, TRICKS } from "./ride-motion.ts";

const between = (least: number, value: number, most: number) =>
  Math.min(most, Math.max(least, value));
/** The place on a page of this width, with the sizes of components/home/Hero.astro. */
const parkOf = (width: number): Park => {
  const rider = Math.min(width * 0.16, between(62, width * 0.065, 104));
  const ramp = Math.min(width * 0.165, between(64, width * 0.1, 144));
  const left = Math.min(width * 0.36, width - ramp - 1.4 * rider);
  const letters = [width * 0.1, width * 0.9];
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
