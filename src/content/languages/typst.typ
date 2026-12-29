// Hours of daylight over the year. The latitude is in degrees north:
// 0 is Quito, 52 is Berlin, 70 is the north of Norway.
#let latitude = 52

#let hours(day) = {
  let declination = -23.44deg * calc.cos(360deg * (day + 10) / 365)
  let x = calc.tan(latitude * 1deg) * calc.tan(declination)
  2 * calc.acos(calc.clamp(-x, -1, 1)) / 15deg
}
#let bar(day) = rect(
  width: 100%, height: hours(day) / 24 * 100%, radius: 1mm,
  fill: gradient.linear(orange, yellow, orange, angle: 90deg),
)

#set page(width: 13cm, height: auto, margin: 1.2cm, fill: rgb("#14213d"))
#set text(fill: rgb("#ffe8b0"))
#show heading: set text(24pt)

= Daylight over the year
Sunrise to sunset in each week at #latitude° north

#grid(
  columns: (1fr,) * 52, rows: 9cm, gutter: 0.6mm, align: horizon,
  ..range(52).map(week => bar(7 * week)),
)
#"JFMAMJJASOND".clusters().join(h(1fr))

#let length(day) = strong[#calc.round(hours(day), digits: 1) hours]
21 June: #length(172), 21 December: #length(355)
