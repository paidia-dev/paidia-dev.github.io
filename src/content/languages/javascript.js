const wait = (ms) => new Promise((done) => setTimeout(done, ms));

async function cook([dish, minutes]) {
  await wait(minutes * 20);
  console.log(`${dish} is ready after ${minutes} minutes`);
  return dish;
}

// All three start at once, and the results keep their order.
const times = { Pasta: 9, Sauce: 6, Tea: 3 };
const meal = await Promise.all(Object.entries(times).map(cook));
console.log("Served:", meal);
