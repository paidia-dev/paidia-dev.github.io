-- A type-safe printf: its format
-- says which arguments follow
module Main

data Format = Str Format | Num Format | Lit Char Format | End

parse : List Char -> Format
parse ('%' :: 's' :: cs) = Str (parse cs)
parse ('%' :: 'd' :: cs) = Num (parse cs)
parse (c :: cs) = Lit c (parse cs)
parse [] = End

-- The type of printf for a format: String for %s, Int for %d.
Printf : Format -> Type
Printf (Str f) = String -> Printf f
Printf (Num f) = Int -> Printf f
Printf (Lit c f) = Printf f
Printf End = String

fill : (f : Format) -> String -> Printf f
fill (Str f) done = \s => fill f (done ++ s)
fill (Num f) done = \n => fill f (done ++ show n)
fill (Lit c f) done = fill f (done ++ cast c)
fill End done = done

printf : (format : String) -> Printf (parse (unpack format))
printf format = fill _ ""

main : IO ()
main = putStrLn (printf "%s is %d metres high." "Everest" 8849)
