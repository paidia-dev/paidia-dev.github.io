# The greatest common divisor of 252 and 105, by Euclid
        .text
        .globl main
main:   li $a0, 252
        li $a1, 105
loop:   rem $t0, $a0, $a1
        move $a0, $a1
        move $a1, $t0
        bnez $a1, loop
        li $v0, 1               # PrintInt
        syscall
        li $v0, 10              # Exit
        syscall
