% The fewest coins that make 99 cents
array[1..6] of int: value = [1, 2, 5, 10, 20, 50];
array[1..6] of var 0..99: number;

constraint sum(c in 1..6)(value[c] * number[c]) = 99;

solve minimize sum(number);

output ["\(number[c]) of \(value[c])\n"
        | c in 1..6 where fix(number[c]) > 0];
