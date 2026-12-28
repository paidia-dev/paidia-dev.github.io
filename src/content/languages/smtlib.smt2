; Rabbits and hens have 8 heads and 22 legs.
(declare-const rabbits Int)
(declare-const hens Int)
(assert (and (>= rabbits 0) (>= hens 0)))
(assert (= (+ rabbits hens) 8))
(assert (= (+ (* 4 rabbits) (* 2 hens)) 22))
(check-sat)
(get-value (rabbits hens))

; Is there another answer?
(assert (distinct rabbits 3))
(check-sat)
