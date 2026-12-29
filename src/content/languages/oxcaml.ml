(* Stack allocation: no work for
   the garbage collector *)
type point = { x : float; y : float }

(* [local]: the compiler checks that no point is kept. *)
let distance (p @ local) (q @ local) =
  Float.hypot (p.x -. q.x) (p.y -. q.y)

(* The perimeter of a regular polygon in a circle of length π *)
let perimeter corners =
  let angle = 2. *. Float.pi /. float corners in
  let p = stack_ { x = 0.5; y = 0. } in
  let q = stack_ { x = 0.5 *. cos angle; y = 0.5 *. sin angle } in
  float corners *. distance p q

let () =
  List.iter
    (fun n -> Printf.printf "%5d corners  %.6f\n" n (perimeter n))
    [3; 6; 12; 24; 48; 96; 1000]
