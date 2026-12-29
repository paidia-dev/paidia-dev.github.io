;; call/cc as a save point: `load`
;; is the rest of the game
(import (scheme base) (scheme write))

(define load #f)

(define (save-point door)
  (call/cc (lambda (rest) (set! load rest) door)))

(define (say . words)
  (for-each display words)
  (newline))

(define (play)
  (say "Game saved")
  (let ((door (save-point 1)))   ; (load 2) returns here with 2
    (say "Door " door)
    (case door
      ((1) (say "  a dragon: game over") (load 2))
      ((2) (say "  a pit: game over") (load 3))
      (else (say "  the treasure")))))

(play)
