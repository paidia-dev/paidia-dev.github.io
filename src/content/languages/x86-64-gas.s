        .globl  main
        .data
word:   .ascii  "stressed\n"
        .text
main:   movq    word(%rip), %rax
        bswapq  %rax                    # turns the letters round
        movq    %rax, word(%rip)
        movl    $1, %eax                # write
        movl    $1, %edi                # to the output
        leaq    word(%rip), %rsi
        movl    $9, %edx                # nine bytes
        syscall
        xorl    %eax, %eax
        ret
