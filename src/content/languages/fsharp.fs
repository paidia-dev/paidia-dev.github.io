// Units of measure: the compiler checks them.
[<Measure>] type m
[<Measure>] type s

let g = 9.81<m / s^2>
let fall (time: float<s>) = 0.5 * g * time * time

[ 1.0<s> .. 1.0<s> .. 3.0<s> ]
|> List.map (fun time -> time, fall time)
|> List.iter (fun (time, way) -> printfn "%.0f s: %.1f m" time way)
