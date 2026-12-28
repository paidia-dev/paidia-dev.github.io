;; Code is data: a macro takes forms and gives back a form.
(defmacro infix [[a & more]]
  (reduce (fn [left [op right]] (list op left right))
          a
          (partition 2 more)))

(println (infix [1 + 2 * 3]))
(println (macroexpand-1 '(infix [1 + 2 * 3])))
