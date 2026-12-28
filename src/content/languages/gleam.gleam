import gleam/int
import gleam/io
import gleam/list
import gleam/string

pub fn main() {
  [3, 1, 4, 1, 5, 9, 2, 6]
  |> list.unique
  |> list.sort(by: int.compare)
  |> list.map(fn(n) { int.to_string(n * n) })
  |> string.join(with: ", ")
  |> io.println
}
