// The one idea of the language switcher (src/pages/languages.astro) in each language.
// Each program adds up the squares of the odd numbers from 1 to 10: 165.
import type { Entry } from "../islands/LanguageSwitcher.tsx";

export const SUM_OF_ODD_SQUARES: readonly Entry[] = [
  {
    id: "javascript",
    label: "JavaScript",
    code: `// Add up the squares of the odd numbers from 1 to 10.
const odd = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n % 2 === 1);
console.log(odd.map((n) => n * n).reduce((a, b) => a + b, 0));
`,
  },
  {
    id: "typescript",
    label: "TypeScript",
    code: `// Add up the squares of the odd numbers from 1 to 10.
const odd: number[] = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10].filter((n) => n % 2 === 1);
const total: number = odd.map((n) => n * n).reduce((a, b) => a + b, 0);
console.log(total);
`,
  },
  {
    id: "python",
    label: "Python",
    code: `# Add up the squares of the odd numbers from 1 to 10.
odd = [n for n in range(1, 11) if n % 2 == 1]
print(sum(n * n for n in odd))
`,
  },
  {
    id: "lua",
    label: "Lua",
    code: `-- Add up the squares of the odd numbers from 1 to 10.
local total = 0
for n = 1, 10, 2 do
  total = total + n * n
end
print(total)
`,
  },
  {
    id: "ocaml",
    label: "OCaml",
    code: String.raw`(* Add up the squares of the odd numbers from 1 to 10. *)
let total =
  List.init 10 (fun i -> i + 1)
  |> List.filter (fun n -> n mod 2 = 1)
  |> List.fold_left (fun acc n -> acc + (n * n)) 0

let () = Printf.printf "%d\n" total
`,
  },
  {
    id: "haskell",
    label: "Haskell",
    code: `-- Add up the squares of the odd numbers from 1 to 10.
main :: IO ()
main = print (sum [n * n | n <- [1 .. 10 :: Int], odd n])
`,
  },
  {
    id: "scheme",
    label: "Scheme",
    code: `(import (scheme base) (scheme write))

;; Add up the squares of the odd numbers from 1 to 10.
(define (sum-odd-squares limit)
  (let loop ((n 1) (total 0))
    (cond ((> n limit) total)
          ((odd? n) (loop (+ n 1) (+ total (* n n))))
          (else (loop (+ n 1) total)))))

(display (sum-odd-squares 10))
(newline)
`,
  },
  {
    id: "sml",
    label: "Standard ML",
    code: `(* Add up the squares of the odd numbers from 1 to 10. *)
fun sumOddSquares limit =
  let
    fun go (n, total) =
      if n > limit then total
      else if n mod 2 = 1 then go (n + 1, total + n * n)
      else go (n + 1, total)
  in
    go (1, 0)
  end;

val answer = sumOddSquares 10;
`,
  },
  {
    id: "scala",
    label: "Scala",
    // Its compiler needs half a minute in Firefox on a fast machine; the package stops it after one.
    runTimeout: 180_000,
    code: `// Add up the squares of the odd numbers from 1 to 10.
@main def sumOfOddSquares(): Unit =
  val odd = (1 to 10).filter(_ % 2 == 1)
  println(odd.map(n => n * n).sum)
`,
  },
  {
    id: "gleam",
    label: "Gleam",
    code: `import gleam/int
import gleam/io

// Add up the squares of the odd numbers from 1 to 10.
fn sum_odd_squares(n: Int, total: Int) -> Int {
  case n {
    0 -> total
    _ if n % 2 == 1 -> sum_odd_squares(n - 1, total + n * n)
    _ -> sum_odd_squares(n - 1, total)
  }
}

pub fn main() {
  sum_odd_squares(10, 0)
  |> int.to_string
  |> io.println
}
`,
  },
  {
    id: "koka",
    label: "Koka",
    code: `// Add up the squares of the odd numbers from 1 to 10.
fun main()
  val odd = list(1, 10).filter(fn(n) n % 2 == 1)
  println(odd.map(fn(n) n * n).foldl(0, fn(a, b) a + b))
`,
  },
  {
    id: "effekt",
    label: "Effekt",
    code: `// Add up the squares of the odd numbers from 1 to 9.
def main() = {
  val odd = [1, 2, 3, 4, 5, 6, 7, 8, 9].filter { n => n.mod(2) == 1 }
  println(show(odd.map { n => n * n }.foldLeft(0) { (a, b) => a + b }))
}
`,
  },
  {
    id: "prolog",
    label: "Prolog",
    code: `% Add up the squares of the odd numbers from 1 to 10.
sum_odd_squares(Limit, Sum) :-
    findall(S, (between(1, Limit, N), N mod 2 =:= 1, S is N * N), Squares),
    sum_list(Squares, Sum).

?- sum_odd_squares(10, Sum).
`,
  },
  {
    id: "sql",
    label: "SQL",
    code: `-- Add up the squares of the odd numbers from 1 to 10.
WITH RECURSIVE n(i) AS (
  SELECT 1 UNION ALL SELECT i + 1 FROM n WHERE i < 10
)
SELECT SUM(i * i) AS sum_of_odd_squares FROM n WHERE i % 2 = 1;
`,
  },
  {
    id: "rocq",
    label: "Rocq",
    code: `(* Add up the squares of the odd numbers from 1 to 10. *)
Require Import List.

Compute fold_left Nat.add (map (fun n => Nat.mul n n) (filter Nat.odd (seq 1 10))) 0.
`,
  },
  {
    id: "typst",
    label: "Typst",
    code: `#set page(width: 12cm, height: auto, margin: 1cm)
Add up the squares of the odd numbers from 1 to 10: the sum is
#range(1, 11).filter(n => calc.odd(n)).map(n => n * n).sum().
`,
  },
];
