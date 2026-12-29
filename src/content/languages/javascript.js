// A cooking schedule with promises
const wait = (ms) => new Promise((resolve) => setTimeout(resolve, ms));
let work = 0;

// Starts when the steps before it are done; resolves to its end.
async function cook(step, minutes, ...before) {
  const start = Math.max(0, ...(await Promise.all(before)));
  const end = start + minutes;
  work += minutes;
  await wait(minutes * 20);
  const bar = " ".repeat(start) + "█".repeat(minutes);
  console.log(step.padEnd(7), bar, end);
  return end;
}

const water = cook("water", 8);
const onions = cook("onions", 5);
const sauce = cook("sauce", 11, onions);
const pasta = cook("pasta", 10, water);
const total = await cook("serve", 2, sauce, pasta);

console.log(`\nWork: ${work} min, total time: ${total} min`);
