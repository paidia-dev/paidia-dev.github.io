;; Noughts and crosses: each move
;; makes a new, immutable board
(ns game (:require [clojure.string :as str]))

(defn play
  "The boards of a game that goes on from `board`."
  [board marks moves]
  (reductions (fn [b [mark square]] (assoc b square mark))
              board
              (map vector marks moves)))

(defn show [boards]
  (doseq [row [0 3 6]]
    (println (str/join "  " (map #(str/join (subvec % row (+ row 3)))
                                 boards)))))

(def empty-board (vec (repeat 9 "·")))
(def game (play empty-board (cycle "XO") [4 0 8 1 2 5 6]))

(println "X wins:")
(show (rest game))

(println "\nA draw, from the third board on:")
(show (play (nth game 3) (cycle "OX") [2 1 7 5 3 6]))
