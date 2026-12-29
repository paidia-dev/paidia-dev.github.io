const WIDTH = 7;
const HEIGHT = 4;

/** The meadow as text, with the bee where the arrows have taken it. */
export function meadow(arrows: string) {
  let [x, y] = [0, HEIGHT - 1];
  for (const arrow of arrows) {
    if (arrow === "→" && x < WIDTH - 1) x++;
    if (arrow === "←" && x > 0) x--;
    if (arrow === "↑" && y > 0) y--;
    if (arrow === "↓" && y < HEIGHT - 1) y++;
  }
  const field = (column: number, row: number) => {
    const bee = column === x && row === y;
    const flower = column === 5 && row === 1;
    return bee ? (flower ? "🍯" : "🐝") : flower ? "🌻" : "🟩";
  };
  return Array.from({ length: HEIGHT }, (_, row) =>
    Array.from({ length: WIDTH }, (_, column) => field(column, row)).join(""),
  ).join("\n");
}
