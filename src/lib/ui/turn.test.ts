import { expect, test } from "vitest";
import { turned } from "./turn.ts";

const program = "persp(volcano, theta = 140, phi = 35, r = 9)";

test("a drag changes the two angles of the view alone", () => {
  expect(turned(program, 100, -50)).toBe("persp(volcano, theta = 200, phi = 5, r = 9)");
  expect(turned(program, 0, 0)).toBe(program);
});

test("the view goes round, and stays between the horizon and the top", () => {
  expect(turned(program, 500, 500)).toBe("persp(volcano, theta = 80, phi = 90, r = 9)");
  expect(turned(program, -300, -500)).toBe("persp(volcano, theta = 320, phi = 0, r = 9)");
});
