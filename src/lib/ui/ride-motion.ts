// How the brace rides: a small simulation, from which ride.ts makes the
// animation. The wheels follow the ground and the ramp, whose top is upright,
// so the brace flies straight up from it, does a trick in the air (TRICKS), and
// gravity brings it back down the same way. Now and then it pushes itself off the
// ramp instead and flies in an arc over the headline (`over`). The body is a pair
// of springs on the board: it leans into a change of speed, and its knees bend
// under load. All lengths are in pixels, with x to the right and y up.

/** A letter of the headline as it is drawn: its middle, half its width, and from where to where it is above the ground. */
export interface Letter {
  middle: number;
  half: number;
  low: number;
  high: number;
}

/** The place of the ride: its width, the ramp's radius, and the brace's width and place at rest. */
export interface Park {
  width: number;
  ramp: number;
  rider: number;
  /** The middle of the board at rest. */
  home: number;
  letters: readonly Letter[];
  /** From the ground to the top of the page. */
  room: number;
}

/** One moment: the board against its place at rest, the body on it, and how high each letter is. */
export interface Moment {
  x: number;
  y: number;
  /** Clockwise, in degrees, as CSS turns: the ground under the board. */
  turn: number;
  /** Where it looks: 1 to the right, -1 to the left, and between them as it turns around. */
  face: number;
  lean: number;
  /** How far the knees bend, as a part of the body's height; below 0 it stretches. */
  bend: number;
  /** How wide the body looks against the board, which is thinner from the front. */
  body: number;
  /** The board as it rolls around its length: how high its deck looks, which shows its face. */
  deck: number;
  /** Where its wheels are: 1 below the deck, -1 above it. */
  wheels: number;
  /** How far the board is from the feet. */
  apart: number;
  /** How high each letter is; below 0 it ducks. */
  letters: number[];
  /** Whether it flies over the headline. */
  over: boolean;
  /** How fast its time goes: below 1 in slow motion. */
  pace: number;
}

/** What it does in the air, where a part of the flight is a number from 0 to 1. */
interface Trick {
  /** Half turns around its own length; an odd number, since it comes back looking to the left. */
  turns: number;
  /** The parts of the flight at which it begins and ends to turn. */
  between: [number, number];
  /** Somersaults. */
  flips?: number;
  /** Rolls of the board around its length, under the feet. */
  rolls?: number;
  /** How far it tilts the board and comes back, in radians. */
  tilt?: number;
  /** How far the knees bend. */
  knees: number;
  /** How far it is from the wall, in widths of the brace. */
  out: number;
  /** It flies over the headline, with somersaults backwards, and lands near its place. */
  over?: boolean;
}

const TRICK = {
  turn: { turns: 1, between: [0.12, 0.88], knees: 0.24, out: 0.12 },
  spin: { turns: 3, between: [0.06, 0.94], knees: 0.2, out: 0.16 },
  flip: { turns: 1, between: [0.3, 0.8], flips: 1, knees: 0.3, out: 0.09 },
  kickflip: { turns: 1, between: [0.45, 0.95], rolls: 1, knees: 0.28, out: 0.2 },
  grab: { turns: 1, between: [0.5, 0.95], tilt: 0.7, knees: 0.42, out: 0.2 },
  comet: { turns: 3, between: [0.06, 0.94], flips: 2, knees: 0.4, out: 0, over: true },
} satisfies Record<string, Trick>;

export type TrickName = keyof typeof TRICK;
export const TRICKS = Object.keys(TRICK) as TrickName[];
/** The one that is rare: ride.ts adds its effects (ride-effects.ts). */
export const RARE = "comet" satisfies TrickName;

/** Moments for each second of the ride. */
export const RATE = 60;
/** Steps of the simulation between two moments. */
const FINE = 8;
/** A page may move by itself for five seconds at most (WCAG 2.2.2). */
const LONGEST = 4.6;

// Of the drawing, as parts of its width: a wheel's radius, half the way between the two, the
// height of the head, and how wide the board and the body are seen from the front.
const WHEEL = 24 / 344;
const AXLES = 106 / 344;
const TALL = 0.92;
const THIN = 0.3;
const STOUT = 0.5;

// In widths of the brace and seconds: how high it flies above the ramp, how high it hops to turn on
// the spot at the end, and how long it crouches before that.
const GRAVITY = 17;
const FLIGHT = 0.75;
const HOP = 0.2;
const CROUCH = 0.16;

// Of the flight over the headline: the least and the most it rises above the ramp, the height of
// the middle of the body, around which it turns, how long its legs push it off, the part of the way
// home that is left to roll, and how slow its time goes at the top.
const LEAST = 0.8;
const MOST = 2.2;
const MIDDLE = 0.42;
const PUSH = 0.07;
const ROLL = 0.3;
const SLOW = 0.55;
/** How fast the shock of the landing runs along the letters. */
const SHOCK = 15;

const clamp = (value: number, least: number, most: number) =>
  Math.min(most, Math.max(least, value));
const smooth = (value: number) => {
  const part = clamp(value, 0, 1);
  return part * part * (3 - 2 * part);
};
const degrees = (angle: number) => (angle * 180) / Math.PI;

/** A value that is drawn to a target and swings a little beyond it. */
class Spring {
  value = 0;
  speed = 0;
  readonly #stiffness: number;
  readonly #damping: number;
  constructor(swingsPerSecond: number, damping: number) {
    const pace = 2 * Math.PI * swingsPerSecond;
    this.#stiffness = pace * pace;
    this.#damping = 2 * damping * pace;
  }
  step(target: number, dt: number) {
    this.speed += (this.#stiffness * (target - this.value) - this.#damping * this.speed) * dt;
    this.value += this.speed * dt;
  }
  /** Whether it has come to rest at 0, but for what nobody sees. */
  still(size = 1) {
    return Math.abs(this.value) < 0.004 * size && Math.abs(this.speed) < 0.05 * size;
  }
}

/**
 * The whole ride, moment by moment. It begins outside at the left, already rolling, or from rest;
 * it flies out of the ramp with a trick, comes back looking to the left, brakes, and hops around on
 * the spot.
 */
export function ride(park: Park, from: "outside" | "rest", name: TrickName): Moment[] {
  const trick: Trick = TRICK[name];
  const { rider: size, home } = park;
  const gravity = GRAVITY * size;
  const axles = AXLES * size;
  // The way of a wheel's middle: level up to 0, around the middle of the ramp's circle, then up.
  const foot = park.width - park.ramp;
  const radius = park.ramp - WHEEL * size;
  const top = (radius * Math.PI) / 2;
  const wheel = (way: number): [x: number, y: number] => {
    if (way <= 0) return [way, 0];
    if (way >= top) return [radius, radius + way - top];
    return [radius * Math.sin(way / radius), radius * (1 - Math.cos(way / radius))];
  };
  const board = (way: number) => {
    const [left, low] = wheel(way - axles);
    const [right, high] = wheel(way + axles);
    const slope = Math.atan2(high - low, right - left);
    return { x: (left + right) / 2, y: (low + high) / 2, slope };
  };

  // As fast as it must be on the level to fly that high, and what is left of it at the ramp's top.
  const flight = trick.over ? clamp(park.room / size - 1.05 - radius / size, LEAST, MOST) : FLIGHT;
  const speed = Math.sqrt(2 * gravity * (radius + flight * size));
  const leaving = Math.sqrt(2 * gravity * flight * size);
  const hop = Math.sqrt((8 * HOP * size) / gravity);
  const rest = home - foot;
  const kick = (speed * speed) / (1.7 * (-rest - axles));
  const braking = 0.6 * -rest;

  // Over the headline the middle of the body flies as a ball does, from where the board leaves the
  // ramp to where it lands, and the board turns around it.
  const middle = MIDDLE * size;
  const landing = Math.min(ROLL * -rest + rest, -axles);
  const above = radius + axles;
  const up = Math.sqrt(Math.max(0, leaving * leaving - 2 * gravity * axles));
  const long = (up + Math.sqrt(up * up + 2 * gravity * (above - middle))) / gravity;
  const across = (radius - middle - landing) / (long - PUSH / 2);
  const flying = (since: number) => {
    const part = clamp(since / long, 0, 1);
    const over = trick.flips ? 2 * Math.PI * trick.flips - Math.PI / 2 : 0;
    // It leaves the ramp and lands turning slowly, and fast between them, as it is small then.
    const turned = part * (0.25 + part * (2.25 - 1.5 * part));
    const slope = Math.PI / 2 + over * turned;
    const pushed = since < PUSH ? (since * since) / (2 * PUSH) : since - PUSH / 2;
    return {
      x: radius - middle - across * pushed + middle * Math.sin(slope),
      y: above + up * since - (gravity * since * since) / 2 - middle * Math.cos(slope),
      slope,
    };
  };

  let way = from === "rest" ? rest : -foot - size / 2;
  let velocity = from === "rest" ? 0 : speed;
  let back = false;
  let brake = 0;
  let off = Number.POSITIVE_INFINITY;
  let landed = Number.POSITIVE_INFINITY;
  let stood = Number.POSITIVE_INFINITY;
  const lean = new Spring(2.1, 0.42);
  const bend = new Spring(4.2, 0.45);
  const letters = park.letters.map(() => new Spring(4.4, 0.4));
  const moments: Moment[] = [];
  let time = 0;
  let pace = 1;

  for (let n = 0; n < 12 * RATE * FINE; n++) {
    const dt = pace / (RATE * FINE);
    time += dt;
    if (trick.over && off > time && way - axles >= top) off = time;
    const over = time >= off && landed > time;

    // Along the way: a kick from rest, gravity on the ramp, and the brake at the end.
    let push = 0;
    if (!back && way < -axles && velocity < speed) push = kick * smooth((time - 0.12) / 0.16);
    if (time >= stood || over) velocity = 0;
    else if (back && way < -axles && way - rest < braking) {
      brake ||= (velocity * velocity) / (2 * (way - rest));
      push = brake;
      velocity = -Math.sqrt(2 * push * Math.max(0, way - rest));
      if (way - rest < 0.4) stood = time;
    } else velocity += (push - gravity * Math.sin(board(way).slope)) * dt;
    way += velocity * dt;
    if (velocity < 0) back = true;
    if (over && time - off >= long) {
      // Its knees take the fall.
      landed = time;
      back = true;
      way = landing;
      velocity = -across;
      bend.speed += 9 * Math.sqrt((up * up) / (gravity * size) + 1);
    }
    const away = over && landed > time;
    let { x, y, slope } = away ? flying(time - off) : board(way);

    // In the air it does its trick, a little away from the wall. In the hop at the end it turns.
    let air = way > top ? clamp((leaving - velocity) / (2 * leaving), 0, 1) : 0;
    if (away) air = clamp((time - off) / long, 0, 1);
    pace = away ? 1 - (1 - SLOW) * Math.sin(Math.PI * air) ** 2 : 1;
    const spot = time - stood;
    const hopping = clamp((spot - CROUCH) / hop, 0, 1);
    let about = back ? Math.PI : 0;
    let rolled = 0;
    let apart = 0;
    if (air > 0) {
      const { turns, between, flips = 0, rolls = 0, tilt = 0, out } = trick;
      const swing = Math.sin(Math.PI * air);
      about = turns * Math.PI * smooth((air - between[0]) / (between[1] - between[0]));
      rolled = rolls * 2 * Math.PI * smooth((air - 0.1) / 0.6);
      apart = rolls ? 0.26 * size * Math.sin(Math.PI * clamp(air / 0.8, 0, 1)) : 0;
      // A somersault and a tilt go around the middle of the body, not around the wheels.
      const around = away
        ? 0
        : flips * 2 * Math.PI * smooth((air - 0.05) / 0.87) + tilt * swing * swing;
      x += (Math.sin(slope - around) - Math.sin(slope)) * 0.4 * size - out * size * swing * swing;
      y += (Math.cos(slope) - Math.cos(slope - around)) * 0.4 * size;
      slope -= around;
    } else if (hopping > 0) {
      about = Math.PI * (1 - smooth(hopping));
      y = 4 * HOP * size * hopping * (1 - hopping);
    }
    const face = Math.cos(about);

    // The body: how much heavier than at rest it is, and where the change of speed pulls it.
    const curved =
      clamp((way + axles) / (2 * axles), 0, 1) * clamp((top + axles - way) / (2 * axles), 0, 1);
    const load = Math.cos(slope) + (curved * velocity * velocity) / (radius * gravity) - 1;
    let knees = clamp(0.1 * load, -0.1, 0.24);
    if (air > 0) knees = air < 0.8 ? trick.knees : 0;
    if (trick.over && !back) {
      // It crouches on the ramp, pushes itself off, and opens again before it lands.
      if (way > top * 0.45) knees = 0.32;
      if (away && (air < 0.09 || air > 0.86)) knees = -0.12;
    }
    if (spot >= 0 && spot < CROUCH) knees = 0.22;
    if (hopping > 0 && hopping < 1) knees = hopping < 0.2 ? -0.1 : 0.1;
    if (hopping === 1 && spot - dt < CROUCH + hop) bend.speed += 4;
    if (from === "rest" && time < 0.16) knees = 0.16;
    bend.step(knees, dt);
    const upright = air > 0 && !trick.flips ? 0.5 * Math.sin(Math.PI * air) : 0;
    lean.step(clamp(Math.atan(push / gravity) * 0.75, 0, 0.34) + upright, dt);

    // The letters make room for its head: a little as it passes, and more where it is high.
    const tilt = slope - lean.value;
    const head = x - Math.sin(tilt) * TALL * size;
    const high = Math.max(0, y - (1 - Math.cos(tilt)) * TALL * size);
    const rolling = smooth(Math.abs(velocity) / (0.6 * speed));
    letters.forEach((letter, index) => {
      const middleOf = (park.letters[index]?.middle ?? 0) - foot;
      const near = Math.max(0, 1 - Math.abs(middleOf - head) / (size * 1.25)) ** 2;
      // Under the flight they duck. The shock of the landing runs through all of them.
      const shock = landed + Math.abs(middleOf - landing) / (SHOCK * size);
      if (time - dt < shock && shock <= time)
        letter.speed += (9 * size) / (1 + Math.abs(middleOf - landing) / (5 * size));
      letter.step(away ? -0.55 * size * near : near * (0.2 * size * rolling + 0.35 * high), dt);
    });

    if (n % FINE === 0)
      moments.push({
        x: x + foot - home + WHEEL * size * Math.sin(slope),
        y: y + WHEEL * size * (1 - Math.cos(slope)),
        turn: -degrees(slope),
        face: (face < 0 ? -1 : 1) * Math.max(THIN, Math.abs(face)),
        lean: degrees(lean.value * face),
        bend: bend.value,
        body: Math.max(STOUT, Math.abs(face)) / Math.max(THIN, Math.abs(face)),
        deck: Math.abs(Math.cos(rolled)) + 1.7 * Math.abs(Math.sin(rolled)),
        wheels: Math.cos(rolled),
        apart,
        letters: letters.map((letter) => letter.value),
        over: away,
        pace,
      });
    const still = lean.still() && bend.still() && letters.every((letter) => letter.still(size));
    if (hopping === 1 && still) break;
  }
  moments.push({
    x: 0,
    y: 0,
    turn: 0,
    face: 1,
    lean: 0,
    bend: 0,
    body: 1,
    deck: 1,
    wheels: 1,
    apart: 0,
    letters: letters.map(() => 0),
    over: false,
    pace: 1,
  });
  return moments;
}

/** How many moments the contour takes to come or to go. */
const FADE = 6;

/**
 * How much of the brace's contour shows at each moment. It is for the letters, which have the brace's
 * colour: whole as long as one is behind the brace, and gone before the sky, the sun and the ground.
 */
export function contour(
  { rider: size, home, letters }: Park,
  moments: readonly Moment[],
): number[] {
  const crossing = moments.map(({ x, y, turn, letters: heights }) => {
    // The body is about a circle around its middle.
    const angle = (turn * Math.PI) / 180;
    const across = home + x + 0.6 * size * Math.sin(angle);
    const up = y + 0.6 * size * Math.cos(angle);
    return letters.some(({ middle, half, low, high }, n) => {
      const risen = up - (heights[n] ?? 0);
      const beside = Math.max(0, Math.abs(across - middle) - half);
      return Math.hypot(beside, Math.max(0, low - risen, risen - high)) < 0.45 * size;
    });
  });
  const near = (n: number) => crossing.slice(Math.max(0, n - FADE), n + FADE + 1).includes(true);
  return moments.map((_, n) => {
    let shown = 0;
    for (let m = n - FADE; m <= n + FADE; m++) if (near(m)) shown++;
    return shown / (2 * FADE + 1);
  });
}

/** How long the ride takes, in seconds: a long one is played faster, as if gravity were stronger. */
export const seconds = (moments: readonly Moment[]) =>
  Math.min(LONGEST, (moments.length - 1) / RATE);
