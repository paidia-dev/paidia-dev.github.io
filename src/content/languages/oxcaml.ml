(* [local_] says that a function keeps its argument only for the
   call, so the caller may put it on the stack with [stack_]. *)
let sum (local_ xs : int list) =
  let rec go acc (local_ xs : int list) =
    match xs with
    | [] -> acc
    | x :: rest -> go (acc + x) rest
  in
  go 0 xs

let () = Printf.printf "sum = %d\n" (sum (stack_ [ 1; 2; 3; 4 ]))
