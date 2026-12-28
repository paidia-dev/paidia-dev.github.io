/**
 * The search of this site: which entries fit what somebody typed, and how
 * well. A word fits by its start, by a part, by its letters in order, or with
 * a slip of the finger: one in a word of four to six letters, two in a longer
 * one, two swapped letters counting as one. The dialog, the examples and the
 * languages use it.
 */

/** Lower case, without accents: what is compared. */
const plain = (text: string) =>
  text
    .toLowerCase()
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .replace("λ", "lambda");

/** How many slips turn one word into the other; `Infinity` for more than `most`. */
function slips(a: string, b: string, most: number): number {
  if (Math.abs(a.length - b.length) > most) return Number.POSITIVE_INFINITY;
  let beforeLast: number[] = [];
  let last = Array.from({ length: b.length + 1 }, (_, i) => i);
  for (let i = 1; i <= a.length; i++) {
    const row = [i];
    for (let j = 1; j <= b.length; j++) {
      const same = a[i - 1] === b[j - 1] ? 0 : 1;
      let cost = Math.min((last[j] ?? 0) + 1, (row[j - 1] ?? 0) + 1, (last[j - 1] ?? 0) + same);
      if (i > 1 && j > 1 && a[i - 1] === b[j - 2] && a[i - 2] === b[j - 1])
        cost = Math.min(cost, (beforeLast[j - 2] ?? 0) + 1);
      row[j] = cost;
    }
    beforeLast = last;
    last = row;
  }
  const count = last[b.length] ?? 0;
  return count <= most ? count : Number.POSITIVE_INFINITY;
}

/** Whether the letters stand in the word in this order. */
function inOrder(letters: string, word: string): boolean {
  let at = 0;
  for (const letter of word) if (letter === letters[at]) at++;
  return at === letters.length;
}

/** How well one typed word fits a text, from 0 to 12. */
function fits(typed: string, text: string): number {
  const at = text.indexOf(typed);
  if (text === typed) return 12;
  const whole = /^([^a-z0-9]|$)/.test(text.slice(at + typed.length));
  if (at === 0) return Math.max(whole ? 9 : 7, 10 - (text.length - typed.length) * 0.1);
  if (at > 0 && /[^a-z0-9]/.test(text[at - 1] ?? "")) return whole ? 8.5 : 8;
  if (at > 0) return typed.length > 1 ? 5 : 0;
  let best = 0;
  for (const word of text.split(/[^a-z0-9+#]+/)) {
    if (typed.length > 3) {
      const most = typed.length > 6 ? 2 : 1;
      const count = Math.min(
        slips(typed, word, most),
        slips(typed, word.slice(0, typed.length), most),
      );
      if (count <= most) best = Math.max(best, 5.5 - count * 1.5);
    }
    if (typed.length > 2 && word[0] === typed[0] && inOrder(typed, word))
      best = Math.max(best, 3.4 * (typed.length / word.length) + 0.8);
  }
  return best;
}

const SMALL_WORDS = new Set("a an the to in on for how do i my of with is it".split(" "));
const wordsOf = (query: string) =>
  plain(query)
    .split(/\s+/)
    .filter((word) => word && !SMALL_WORDS.has(word));

/**
 * How well an entry fits what was typed; 0 where a word fits nowhere. `more`
 * holds other words that people type for it, and `weight` lifts what many look
 * for.
 */
export function score(query: string, title: string, more = "", weight = 0): number {
  const words = wordsOf(query);
  const [inTitle, inMore] = [plain(title), plain(more)];
  let sum = 0;
  for (const word of words) {
    const best = Math.max(fits(word, inTitle), fits(word, inMore) * 0.55);
    if (!best) return 0;
    sum += best;
  }
  return words.length > 0 ? sum / words.length + weight * 0.55 : 0;
}

export interface Piece {
  text: string;
  found: boolean;
}

/** The title cut into the pieces that were typed and the rest, to mark them. */
export function pieces(title: string, query: string): Piece[] {
  const text = plain(title);
  if (text.length !== title.length || !query.trim()) return [{ text: title, found: false }];
  for (const word of plain(query).split(/\s+/)) {
    const at = word ? text.indexOf(word) : -1;
    if (at < 0) continue;
    return [
      { text: title.slice(0, at), found: false },
      { text: title.slice(at, at + word.length), found: true },
      { text: title.slice(at + word.length), found: false },
    ].filter((piece) => piece.text);
  }
  const letters = plain(query).replace(/\s/g, "");
  let at = 0;
  const cut = [...title].map((letter): Piece => {
    const found = plain(letter) === letters[at];
    if (found) at++;
    return { text: letter, found };
  });
  return at === letters.length ? cut : [{ text: title, found: false }];
}
