# The product of the numbers from 1 to 10
        .text
        .globl main
main:   li a0, 1
        li t0, 10
loop:   mul a0, a0, t0
        addi t0, t0, -1
        bnez t0, loop
        li a7, 1                # PrintInt
        ecall
        li a7, 10               # Exit
        ecall
