# The greatest common divisor of 252 and 105, by Euclid
        .data
text:   .asciiz "gcd(252, 105) = "
        .align 2
result: .word 0
        .text
        .globl main
main:   li $s0, 252
        li $s1, 105
loop:   rem $t0, $s0, $s1
        move $s0, $s1
        move $s1, $t0
        bnez $s1, loop

        sw $s0, result
        la $a0, text
        li $v0, 4               # PrintString
        syscall
        move $a0, $s0
        li $v0, 1               # PrintInt
        syscall
        li $v0, 10              # Exit
        syscall
