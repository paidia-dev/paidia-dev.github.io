-- Cantor's diagonal argument: no
-- list holds all binary sequences
module Diagonal where

open import Agda.Builtin.Bool
open import Agda.Builtin.Equality
open import Agda.Builtin.Nat using (Nat)

Sequence = Nat → Bool

not : Bool → Bool
not true  = false
not false = true

-- Differs from sequence n of the list at place n.
diagonal : (Nat → Sequence) → Sequence
diagonal list n = not (list n n)

data ⊥ : Set where

differ : (b : Bool) → not b ≡ b → ⊥
differ true  ()
differ false ()

at : {r s : Sequence} (n : Nat) → r ≡ s → r n ≡ s n
at n refl = refl

-- The tab Goals shows the type of the hole.
theorem : (list : Nat → Sequence) (n : Nat) →
  diagonal list ≡ list n → ⊥
theorem list n same = differ (list n n) ?
