// Minutes to change between trains
type Time = `${number}:${number}`; // "8.15" is a type error
type Leg = { to: string; departs: Time; arrives: Time };

const trip: Leg[] = [
  { to: "Bern", departs: "7:28", arrives: "8:24" },
  { to: "Interlaken", departs: "8:34", arrives: "9:28" },
  { to: "Grindelwald", departs: "9:35", arrives: "10:09" },
];

const minutes = (time: Time) => {
  const [hour = 0, minute = 0] = time.split(":").map(Number);
  return hour * 60 + minute;
};

for (const [i, { to, departs, arrives }] of trip.entries()) {
  console.log(`${departs} – ${arrives.padEnd(5)}  ${to}`);
  const next = trip[i + 1];
  if (!next) break;
  const change = minutes(next.departs) - minutes(arrives);
  console.log(`              ${change} min to change`);
}
