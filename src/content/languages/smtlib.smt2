(set-option :produce-unsat-cores true)
(set-option :produce-proofs true)

; Rabbits and hens have 8 heads and 22 legs.
(declare-const rabbits Int)
(declare-const hens Int)
(assert (! (= (+ rabbits hens) 8) :named heads))
(assert (! (= (+ (* 4 rabbits) (* 2 hens)) 22) :named legs))
(check-sat)
(get-value (rabbits hens))

; Can there be as many of the one as of the other?
(assert (! (= rabbits hens) :named as-many))
(check-sat)
