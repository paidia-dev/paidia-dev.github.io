// Fuel for Air Canada flight 143
// (1983), with units of measure
[<Measure>] type kg
[<Measure>] type lb
[<Measure>] type litre

let needed = 22300.0<kg>
let inTanks = 7682.0<litre>

let toAdd (density: float<kg / litre>) =
    (needed - inTanks * density) / density

let show label (fuel: float<litre>) =
    let bar = String.replicate (int (fuel / 1500.0<litre>)) "■"
    printfn "%-6s %s %.0f litres" label bar fuel

show "needed" (toAdd 0.803<kg / litre>)

// The crew used 1.77, the density in pounds per litre.
// `toAdd 1.77<lb / litre>` does not compile. This factor
// treats a pound as a kilogram:
let mistake = 1.0<kg / lb>
show "added" (toAdd (1.77<lb / litre> * mistake))
