# The product of the numbers from 1 to 10
        .data
text:   .asciz "10! = "
result: .word 0
        .text
        .globl main
main:   li s0, 1
        li t0, 10
loop:   mul s0, s0, t0
        addi t0, t0, -1
        bnez t0, loop

        la t1, result
        sw s0, (t1)
        la a0, text
        li a7, 4                # PrintString
        ecall
        mv a0, s0
        li a7, 1                # PrintInt
        ecall
        li a7, 10               # Exit
        ecall
