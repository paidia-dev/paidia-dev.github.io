// The Monty Hall problem: exact
// chances from an effect handler
import std/num/float64

effect pick
  ctl pick(doors : list<int>) : int  // a door at random

fun game(switch : bool) : pick bool
  val car = pick([1,2,3])
  val mine = pick([1,2,3])
  val opened = pick([1,2,3].filter(fn(d) d != car && d != mine))
  val last = if switch then 6 - mine - opened else mine
  last == car

// Resumes with every door in turn, and takes the mean of the results.
fun chance(play : () -> pick bool) : float64
  with handler
    return(won) if won then 1.0 else 0.0
    ctl pick(doors) doors.map(resume).sum / doors.length.float64
  play()

fun report(choice : string, p : float64) : console ()
  val bar = "■".repeat((p * 30.0).round.int)
  println(choice ++ bar ++ " " ++ (100.0 * p).show(0) ++ " %")

fun main()
  report("stay   ", chance{ game(False) })
  report("switch ", chance{ game(True) })
