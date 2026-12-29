let
  fib = n: if n < 2 then n else fib (n - 1) + fib (n - 2);
in
rec {
  numbers = builtins.genList fib 8;
  sum = builtins.foldl' builtins.add 0 numbers;
  # Only what is needed is evaluated: a length needs no element.
  length = builtins.length [ (throw "This is never evaluated.") ];
  # What Nix would build, and where it would put it.
  greeting = derivation {
    name = "greeting";
    system = "x86_64-linux";
    builder = "/bin/sh";
    args = [
      "-c"
      "echo Hello > $out"
    ];
  };
}
