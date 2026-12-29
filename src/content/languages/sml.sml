(* A compiler from expressions to
   code for a stack machine *)
datatype expr = Num of int | Plus of expr * expr | Times of expr * expr
datatype instr = Push of int | Add | Multiply

fun compile (Num n) = [Push n]
  | compile (Plus (a, b)) = compile a @ compile b @ [Add]
  | compile (Times (a, b)) = compile a @ compile b @ [Multiply]

fun step (Push n, stack) = n :: stack
  | step (Add, b :: a :: rest) = a + b :: rest
  | step (Multiply, b :: a :: rest) = a * b :: rest

fun show (Push n) = "push " ^ Int.toString n
  | show Add = "add"
  | show Multiply = "multiply"

(* Runs an instruction, and prints it with the stack after it. *)
fun run (instr, stack) =
  let val stack = step (instr, stack) in
    print (StringCvt.padRight #" " 12 (show instr));
    print (String.concatWith " " (map Int.toString (rev stack)) ^ "\n");
    stack
  end

val code = compile (Plus (Num 2, Times (Num 3, Num 4)))
val result = foldl run [] code
