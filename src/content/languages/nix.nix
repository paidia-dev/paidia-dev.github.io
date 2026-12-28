let
  fib = n: if n < 2 then n else fib (n - 1) + fib (n - 2);
  greet = name: "Hello, ${name}!";
in
rec {
  numbers = builtins.genList fib 8;
  sum = builtins.foldl' builtins.add 0 numbers;
  message = greet "Ada";
  # Only what is needed is evaluated: a length needs no element.
  length = builtins.length [ (throw "This is never evaluated.") ];
}
