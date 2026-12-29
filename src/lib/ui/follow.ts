// A control of the page that writes the program and runs it: the slider, and the chart that turns.
import type { PaidiaPlaygroundElement } from "@paidia/core/element";

/**
 * Puts each program into `playground` and runs it, one at a time and always the newest. Until the last has run and
 * `drawn()` says that its result is there, the playground has the attribute `data-driven`: it looks as it does at
 * rest (styles/playground.css), since many short runs would make its buttons and the line above the result flicker.
 */
export function follow(
  playground: PaidiaPlaygroundElement,
  drawn = () => true,
): (program: string) => void {
  let next: string | undefined;
  let running = false;
  const rest = () => {
    if (running) return;
    if (drawn()) playground.removeAttribute("data-driven");
    else requestAnimationFrame(rest);
  };
  const run = async () => {
    running = true;
    playground.toggleAttribute("data-driven", true);
    while (next !== undefined) {
      playground.value = next;
      next = undefined;
      await playground.run("run").catch(() => undefined);
    }
    running = false;
    // The playground shows the result in the next frame.
    requestAnimationFrame(() => requestAnimationFrame(rest));
  };
  return (program) => {
    if (program === (next ?? playground.value)) return;
    next = program;
    if (!running) void run();
  };
}
