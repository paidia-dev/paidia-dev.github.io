datatype 'a tree = Leaf | Node of 'a tree * 'a * 'a tree

fun insert x Leaf = Node (Leaf, x, Leaf)
  | insert x (Node (l, y, r)) =
      if x < y then Node (insert x l, y, r)
      else Node (l, y, insert x r)

fun toList Leaf = []
  | toList (Node (l, x, r)) = toList l @ [x] @ toList r

val tree = List.foldl (fn (x, t) => insert x t) Leaf [5, 2, 8, 1]
val sorted = toList tree
