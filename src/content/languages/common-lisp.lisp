(defmacro while (test &body body)
  "Evaluates BODY as long as TEST is true."
  `(loop (unless ,test (return)) ,@body))

;; The Collatz sequence of 6, in words.
(let ((n 6))
  (while (/= n 1)
    (format t "~r, " n)
    (setf n (if (evenp n) (/ n 2) (1+ (* 3 n)))))
  (format t "~r~%" n))
