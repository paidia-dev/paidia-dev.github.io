; Eight squares with one instruction: see ymm0 in Registers
        default rel
        global  _start
        section .text
_start: vmovaps ymm0, [numbers]
        vmulps  ymm0, ymm0, ymm0
        mov     eax, 60
        xor     edi, edi
        syscall

        section .rodata align=32
numbers: dd     1.0, 2.0, 3.0, 4.0, 5.0, 6.0, 7.0, 8.0
