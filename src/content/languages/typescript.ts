type Circle = { kind: "circle"; radius: number };
type Square = { kind: "square"; side: number };

// The compiler knows which shape has a radius and which has a side.
const area = (s: Circle | Square): number =>
  s.kind === "circle" ? Math.PI * s.radius ** 2 : s.side ** 2;

const shapes: (Circle | Square)[] = [
  { kind: "circle", radius: 2 },
  { kind: "square", side: 3 },
];
for (const shape of shapes) {
  console.log(`${shape.kind}: ${area(shape).toFixed(2)}`);
}
