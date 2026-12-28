# The primes: what no product of two larger numbers gives
Primes ← {
  range ← 2↓↕𝕩+1
  products ← ⥊ range ×⌜ range
  (¬range∊products) / range
}
•Show Primes 50

# Ten numbers, in groups by what is left after a division by three
•Show 3 (|⊔⊢) ↕10
