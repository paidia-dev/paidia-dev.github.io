Set Warnings "-notation-overridden,-ambiguous-paths".
From mathcomp Require Import boot.

(* The sum of the first numbers, with a big operator *)
Lemma gauss n : 2 * (\sum_(0 <= i < n.+1) i) = n * n.+1.
Proof.
elim: n => [|n IHn].
- by rw big_nat1.
- rw big_nat_recr //= mulnDr IHn.
  by rw -mulnDl addn2 mulnC.
Qed.

Check gauss.
