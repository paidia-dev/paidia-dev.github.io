% A squared rectangle: nine squares of different sizes fill a
% rectangle of 33 by 32 (Zbigniew Moroń, 1925)
include "globals.mzn";
include "ide/vis.mzn";

array[int] of int: side = [18, 15, 14, 10, 9, 8, 7, 4, 1];
int: width = 33;
int: height = 32;

set of int: Square = index_set(side);
array[Square] of var 0..width: x;
array[Square] of var 0..height: y;

constraint forall (s in Square) (
  x[s] + side[s] <= width /\ y[s] + side[s] <= height
);
constraint diffn(x, y, side, side);

solve satisfy;

output ["\(side[s]) at \(x[s]), \(y[s])\n" | s in Square];
array[Square] of int: zero = [0 | s in Square];
output vis_geost_2d(zero, zero, side, side,
  [s: {s} | s in Square], x, y, [s: s | s in Square]);
