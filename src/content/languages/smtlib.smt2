; The absolute value of a 32-bit
; integer can be negative
(set-option :produce-unsat-cores true)
(set-option :produce-proofs true)

; Math.abs of Java
(define-sort Int32 () (_ BitVec 32))
(define-fun absolute ((x Int32)) Int32
  (ite (bvslt x #x00000000) (bvneg x) x))

(declare-const x Int32)
(assert (! (bvslt (absolute x) #x00000000) :named negative))
(check-sat)
(get-value (x (absolute x)))

; It is the only one.
(assert (! (not (= x #x80000000)) :named another))
(check-sat)
