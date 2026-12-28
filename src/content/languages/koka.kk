// The type says that `sum3` asks, and not who answers.
effect ask
  ctl ask() : int

fun sum3() : ask int
  ask() + ask() + ask()

fun main()
  var n := 0
  val total = with ctl ask() { n := n + 1; resume(n) } in sum3()
  println("total = " ++ total.show)
