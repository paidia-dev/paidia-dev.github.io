(import (scheme base) (scheme write))

;; call/cc makes the rest of the program a value. Here it is
;; the way out of a loop.
(define (find-first good? xs)
  (call-with-current-continuation
    (lambda (return)
      (for-each (lambda (x) (if (good? x) (return x))) xs)
      #f)))

(find-first even? '(1 3 4 5 6))
(find-first even? '(1 3 5))
