// Phantom types: a lift can move
// only while its doors are `Shut`
import gleam/io
import gleam/string

pub type Open

pub type Shut

pub type Lift(doors) {
  Lift(floor: Int)
}

fn open(lift: Lift(Shut)) -> Lift(Open) {
  draw(lift.floor, "[  ]")
}

fn shut(lift: Lift(Open)) -> Lift(Shut) {
  draw(lift.floor, "[||]")
}

fn ride(_: Lift(Shut), to floor: Int) -> Lift(Shut) {
  draw(floor, "[||]")
}

fn draw(floor: Int, lift: String) -> Lift(doors) {
  let others = string.repeat(" .  ", _)
  io.println(others(floor) <> lift <> others(5 - floor))
  Lift(floor)
}

// It does not compile without each `|> shut`.
pub fn main() {
  Lift(0) |> open |> shut |> ride(to: 4) |> open |> shut |> ride(to: 1)
}
