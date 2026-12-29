(* There are infinitely many primes: each n has a prime above it. *)
Set Warnings "-notation-overridden,-ambiguous-paths".
From mathcomp Require Import boot.

(* Euclid's proof: let p be a prime factor of n! + 1. If p <= n,
   then p divides n!, and so 1, which is impossible. *)
Theorem no_largest_prime n : exists2 p, prime p & n < p.
Proof.
have [|p p_prime p_divides] := @pdivP (n`! + 1).
  by rw addn1 ltnS fact_gt0.
exists p => //.
rw ltnNge; apply/negP => p_small.
have p_in_fact : p %| n`! by rw dvdn_fact // prime_gt0.
rw dvdn_addr // dvdn1 in p_divides.
by rw (eqP p_divides) in p_prime.
Qed.

Eval compute in [seq p <- iota 100 30 | prime p].   (* 100 to 129 *)
