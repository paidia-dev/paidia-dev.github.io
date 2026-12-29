;; Count the letters of a number's
;; name, then repeat: it ends at 4

(defun name (n)
  (format nil "~r" n))

(defun letters (n)
  (count-if #'alpha-char-p (name n)))

(defun print-chain (n)
  (format t "~d: ~a" n (name n))
  (loop until (= n 4)
        do (setf n (letters n))
           (format t " → ~a" (name n)))
  (terpri))

(dolist (n '(1 7 23 100 1000000))
  (print-chain n))
