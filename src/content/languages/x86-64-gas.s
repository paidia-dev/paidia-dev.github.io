# Reverses a word with bswap
        .globl  main
        .data
word:   .ascii  "stressed\n"            # 8 letters fill rax

        .text
main:   movq    word(%rip), %rax
        bswapq  %rax
        movq    %rax, word(%rip)

        movl    $1, %eax                # write
        movl    $1, %edi                # to standard output
        leaq    word(%rip), %rsi
        movl    $9, %edx                # nine bytes
        syscall
        xorl    %eax, %eax
        ret
