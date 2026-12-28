#set page(width: 12cm, height: auto, margin: 1cm)

= A sum
The first $n$ numbers add up to
$ sum_(k=1)^n k = (n (n + 1)) / 2 $

#table(
  columns: 7,
  $n$, ..range(1, 7).map(n => [#n]),
  $sum$, ..range(1, 7).map(n => [#(n * (n + 1) / 2)]),
)
