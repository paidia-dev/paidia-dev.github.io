(* Every amount from 8 up can be paid in coins of 3 and 5. *)
From Stdlib Require Import Lia.

(* For 8 + n: the number of 3s and the number of 5s. *)
Fixpoint pay (n : nat) : nat * nat :=
  match n with
  | O => (1, 1)
  | S n => match pay n with
           | (a, O) => (a - 3, 2)    (* 3 + 3 + 3 + 1 = 5 + 5 *)
           | (a, S b) => (a + 2, b)  (* 5 + 1 = 3 + 3 *)
           end
  end.
Compute pay 92.                      (* 100 = 30 * 3 + 2 * 5 *)

(* The coins add up to the amount. *)
Theorem pay_correct :
  forall n, let (a, b) := pay n in 3 * a + 5 * b = 8 + n.
Proof.
  induction n as [| n IH].
  - reflexivity.
  - simpl. destruct (pay n) as [a [| b]].
    + lia.
    + lia.
Qed.
