-- A list without an end: only what is asked for is computed.
primes :: [Int]
primes = sieve [2 ..]
  where
    sieve (p : ns) = p : sieve [n | n <- ns, n `mod` p /= 0]
    sieve [] = []

main :: IO ()
main = do
  print (take 10 primes)
  print (takeWhile (< 200) (map (^ (2 :: Int)) primes))
