// A phantom traffic jam on a ring
// road. Each row is one second.
package main

import (
	"cmp"
	"fmt"
	"sync"
)

const cars, road, seconds = 11, 34, 18

func main() {
	var chart [seconds][road]string
	var positions [cars]chan int
	for car := range positions {
		positions[car] = make(chan int, 1)
	}
	var wg sync.WaitGroup
	for car := range cars { // Each car is a goroutine.
		wg.Go(func() {
			position, speed := car*road/cars, 2
			for second := range seconds {
				chart[second][position] = "█"
				if speed == 0 {
					chart[second][position] = "\033[31m█\033[m"
				}
				positions[car] <- position // for the car behind
				ahead := <-positions[(car+1)%cars]
				gap := (ahead-position+road)%road - 1
				speed = min(speed+1, gap, 3)
				if car == 5 && second == 1 { // brakes once
					speed = 0
				}
				position = (position + speed) % road
			}
		})
	}
	wg.Wait()
	for _, row := range chart {
		for _, cell := range row {
			fmt.Print(cmp.Or(cell, "·"))
		}
		fmt.Println()
	}
}
