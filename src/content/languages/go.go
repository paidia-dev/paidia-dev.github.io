package main

import "fmt"

func main() {
	done := make(chan string)
	for _, name := range []string{"Ada", "Alan", "Grace"} {
		go func() { done <- name + " is done" }()
	}
	// The messages arrive in the order in which they are sent.
	for range 3 {
		fmt.Println(<-done)
	}
}
