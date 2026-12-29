# Binary search in a sorted table
        .data
table:  .word 3, 8, 12, 19, 24, 31, 38, 45, 52, 59, 67, 71, 80, 88, 95
yes:    .asciz "Found."
no:     .asciz "Not found."

        .text
        .globl main
main:   li s0, 67               # the number to find
        la t0, table            # the first candidate
        addi t1, t0, 56         # the last candidate

search: sub t2, t1, t0
        srli t2, t2, 3
        slli t2, t2, 2
        add t2, t0, t2          # the middle of t0 and t1
        lw t3, (t2)
        mv a0, t3
        li a7, 1                # PrintInt
        ecall
        li a0, ' '
        li a7, 11               # PrintChar
        ecall

        la a0, yes
        beq t3, s0, end
        blt t3, s0, upper
        addi t1, t2, -4         # continue in the lower half
        j next
upper:  addi t0, t2, 4          # continue in the upper half
next:   bleu t0, t1, search

        la a0, no
end:    li a7, 4                # PrintString
        ecall
        li a7, 10               # Exit
        ecall
