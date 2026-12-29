-- Brute-force attack: the guesses
-- it takes to find a password
import Text.Printf (printf)

-- An infinite list: a, b, …, z, aa, ab, …
candidates :: [String]
candidates = [p ++ [c] | p <- "" : candidates, c <- ['a' .. 'z']]

guesses :: String -> Int
guesses password = 1 + length (takeWhile (/= password) candidates)

-- The time at ten guesses a second.
hours :: Int -> Double
hours n = fromIntegral n / 10 / 3600

main :: IO ()
main = do
  printf "%-9s%8s%8s\n" "password" "guesses" "hours"
  mapM_ report ["x", "me", "cat", "lazy"]
  where
    report p = printf "%-9s%8d%8.2f\n" p (guesses p) (hours (guesses p))
