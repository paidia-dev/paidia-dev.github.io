module Main

import Data.Vect

||| Two vectors of one length give a third. The type says so,
||| and the compiler refuses any other use.
pairs : Vect n a -> Vect n b -> Vect n (a, b)
pairs [] [] = []
pairs (x :: xs) (y :: ys) = (x, y) :: pairs xs ys

main : IO ()
main = do
  printLn (pairs ["Ada", "Grace"] [1815, 1906])
  printLn (pairs [1, 2, 3] ["one", "two", "three"])
