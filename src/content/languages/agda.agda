module Sum where

open import Agda.Builtin.Equality
open import Agda.Builtin.Nat using (Nat; zero; suc; _+_)

next : {m n : Nat} → m ≡ n → suc m ≡ suc n
next refl = refl

-- Adding zero changes nothing. What goes in the hole at the end?
+-zero : (n : Nat) → n + zero ≡ n
+-zero zero    = refl
+-zero (suc n) = ?
