// What flies when the brace takes its rare flight over the headline: sparks off
// the ramp's edge, a tail behind it, and where it lands dust, the characters of
// a program and its score. Each speck is thrown, slowed by the air, drawn down
// by gravity and may bounce, in the same time as the ride (ride-motion.ts), slow
// motion included. Lengths are in pixels from the left end of the ground, with y
// up. ride.ts makes elements and animations of them.
import { type Moment, type Park, RATE } from "./ride-motion.ts";

export interface Speck {
  kind: "spark" | "tail" | "core" | "dust" | "glyph" | "score";
  /** What it says, for a character and the score. */
  text: string;
  /** Which of the three colours. */
  colour: number;
  /** Its width, or its letters' height. */
  size: number;
  /** The moment of the ride at which it appears. */
  from: number;
  /** One for every second moment. */
  frames: { x: number; y: number; turn: number; scale: number; opacity: number }[];
}

/** In widths of the brace and seconds, as ride-motion.ts has it. */
const GRAVITY = 17;
/** Frames are this many moments apart. */
const EVERY = 2;
const GLYPHS = [..."{}()[]<>;=+*/#λ01&|?!%"];

/** How a speck is thrown. Speeds are in widths of the brace for each second. */
interface Throw {
  kind: Speck["kind"];
  text?: string;
  colour: number;
  size: number;
  from: number;
  x: number;
  y: number;
  across: number;
  up: number;
  /** How much of gravity it feels. */
  weight: number;
  /** How much the air slows it: the part of its speed that it loses in a second, about. */
  air: number;
  /** Turns for each second. */
  spin?: number;
  /** How long it is seen, in seconds. */
  life: number;
  /** Its size and how clearly it is seen, for the part of its life that is over. */
  scale: (part: number) => number;
  opacity: (part: number) => number;
}

const between = (least: number, most: number) => least + Math.random() * (most - least);

/** All specks of a ride; none for one that does not fly over the headline. */
export function effects(park: Park, moments: readonly Moment[]): Speck[] {
  const { rider: size, home } = park;
  const off = moments.findIndex(({ over }) => over);
  if (off < 0) return [];
  const landing = moments.findLastIndex(({ over }) => over) + 1;

  const fly = (its: Throw): Speck => {
    let { x, y } = its;
    let across = its.across * size;
    let up = its.up * size;
    let turn = its.spin ? between(-40, 40) : 0;
    const frames: Speck["frames"] = [];
    let age = 0;
    // It ends with the ride at the latest.
    for (let n = its.from; age < its.life && n < moments.length; n++) {
      const part = Math.min(1, age / its.life);
      const left = Math.min(1, (moments.length - 1 - n) / (0.25 * RATE));
      if ((n - its.from) % EVERY === 0)
        frames.push({ x, y, turn, scale: its.scale(part), opacity: its.opacity(part) * left });
      const dt = (moments[n]?.pace ?? 1) / RATE;
      const kept = Math.exp(-its.air * dt);
      across *= kept;
      up = up * kept - GRAVITY * size * its.weight * dt;
      x += across * dt;
      y += up * dt;
      turn += (its.spin ?? 0) * 360 * dt;
      const ground = its.kind === "glyph" ? its.size * 0.35 : 0;
      if (y < ground && up < 0) {
        y = ground;
        up *= -0.45;
        across *= 0.7;
        its.spin = (its.spin ?? 0) * 0.5;
      }
      age += dt;
    }
    return {
      kind: its.kind,
      text: its.text ?? "",
      colour: its.colour,
      size: its.size,
      from: its.from,
      frames,
    };
  };

  const specks: Speck[] = [];
  const fading = (part: number) => 1 - part * part;

  // The wheels strike sparks off the edge.
  const edge = moments[off] as Moment;
  for (let n = 0; n < 16; n++)
    specks.push(
      fly({
        kind: "spark",
        colour: n % 3,
        size: size * between(0.04, 0.09),
        from: off,
        x: home + edge.x,
        y: park.ramp,
        across: between(-5, 0.4),
        up: between(1, 8),
        weight: 0.8,
        air: 1.2,
        life: between(0.35, 0.7),
        scale: (part) => 1 - 0.7 * part,
        opacity: fading,
      }),
    );

  // The tail: a glow with a white core, which hangs in the air and goes out, and embers that fall.
  let last: { x: number; y: number } | undefined;
  for (let n = off; n < landing; n++) {
    const { x, y, turn } = moments[n] as Moment;
    const slope = (-turn * Math.PI) / 180;
    const at = {
      x: home + x - Math.sin(slope) * 0.42 * size,
      y: y + Math.cos(slope) * 0.42 * size,
    };
    if (last && Math.hypot(at.x - last.x, at.y - last.y) < 0.12 * size) continue;
    last = at;
    const hang = { ...at, across: 0, up: 0, from: n, weight: 0.02, air: 4 };
    const shrinking = (part: number) => (1 - part) ** 1.3;
    specks.push(
      fly({
        ...hang,
        kind: "tail",
        colour: 0,
        size: size * 0.62,
        life: 0.62,
        scale: shrinking,
        opacity: (part) => 0.75 * (1 - part),
      }),
      fly({
        ...hang,
        kind: "core",
        colour: 2,
        size: size * 0.24,
        life: 0.42,
        scale: shrinking,
        opacity: (part) => 1 - part,
      }),
    );
    if (n % 2)
      specks.push(
        fly({
          ...hang,
          kind: "spark",
          colour: 1,
          size: size * between(0.05, 0.1),
          across: between(-1.2, 1.2),
          up: between(-0.5, 2),
          weight: 0.4,
          air: 0.8,
          life: between(0.5, 1),
          scale: (part) => 1 - 0.6 * part,
          opacity: fading,
        }),
      );
  }

  // Where it lands: dust to both sides, and the characters of a program out of the ground.
  const { x: down } = moments[landing] as Moment;
  for (let n = 0; n < 16; n++) {
    const side = n % 2 ? 1 : -1;
    specks.push(
      fly({
        kind: "dust",
        colour: 0,
        size: size * between(0.35, 0.7),
        from: landing,
        x: home + down + side * between(0.1, 0.4) * size,
        y: size * 0.06,
        across: side * between(1.5, 7),
        up: between(0.1, 1.4),
        weight: 0.01,
        air: 5,
        life: between(0.45, 0.8),
        scale: (part) => 0.4 + 1.1 * Math.sqrt(part),
        opacity: (part) => 0.7 * (1 - part),
      }),
    );
  }
  const glyphs = 28;
  for (let n = 0; n < glyphs; n++)
    specks.push(
      fly({
        kind: "glyph",
        text: GLYPHS[Math.floor(Math.random() * GLYPHS.length)] ?? "{",
        colour: n % 3,
        size: size * between(0.2, 0.38),
        from: landing,
        x: home + down + between(-0.3, 0.3) * size,
        y: size * 0.1,
        across: ((n + Math.random()) / glyphs - 0.5) * 13,
        up: between(5, 12),
        weight: 0.75,
        air: 0.9,
        spin: between(-1.6, 1.6),
        life: between(1.1, 1.6),
        scale: (part) => Math.min(1, 0.3 + part * 9),
        opacity: (part) => Math.min(1, 3 * (1 - part)),
      }),
    );

  // Two turns backwards.
  specks.push(
    fly({
      kind: "score",
      text: "720°",
      colour: 1,
      size: size * 0.62,
      from: landing,
      x: Math.max(size * 0.9, home + down),
      y: size * 1.15,
      across: 0,
      up: 3.2,
      weight: 0,
      air: 3.4,
      life: 1.25,
      // It springs up and swings into its size.
      scale: (part) => 1 - Math.exp(-14 * part) * Math.cos(20 * part),
      opacity: (part) => Math.min(1, 4 * (1 - part)),
    }),
  );
  return specks;
}
