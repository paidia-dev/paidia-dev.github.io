(* A round-robin scheduler: tasks
   take turns by an effect *)
type _ Effect.t += Yield : unit Effect.t

let yield () = Effect.perform Yield

let task name steps () =
  for step = 1 to steps do
    Printf.printf "%-9s%d of %d\n" name step steps;
    yield ()
  done

let run tasks =
  let queue = Queue.of_seq (List.to_seq tasks) in
  while not (Queue.is_empty queue) do
    match Queue.pop queue () with
    | () -> ()
    | effect Yield, rest ->
        Queue.push (Effect.Deep.continue rest) queue
  done

let () = run [task "download" 3; task "unpack" 2; task "index" 4]
