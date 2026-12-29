; Eight squares with one instruction
        default rel
        global  _start

        section .rodata align=32
numbers: dd     1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0
text:   db      "The squares are in ymm0 and in the memory.", 10
length: equ     $ - text

        section .bss align=32
squares: resd   8

        section .text
_start: vmovaps ymm0, [numbers]
        vmulps  ymm0, ymm0, ymm0
        vmovaps [squares], ymm0

        mov     eax, 1                  ; write
        mov     edi, 1
        lea     rsi, [text]
        mov     edx, length
        syscall
        mov     eax, 60                 ; exit
        xor     edi, edi
        syscall
