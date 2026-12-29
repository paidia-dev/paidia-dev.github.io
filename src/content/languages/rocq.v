Fixpoint double (n : nat) : nat :=
  match n with
  | O => O
  | S k => S (S (double k))
  end.
Compute double 21.

Lemma double_plus : forall n, double n = n + n.
Proof.
  intros n. induction n as [| k IH].
  - reflexivity.
  - simpl. rewrite IH. rewrite <- plus_n_Sm.
    reflexivity.
Qed.
