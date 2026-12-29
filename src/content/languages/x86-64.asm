; The weight of 70 kg on each planet:
; one vmulps computes all eight.
        default rel
        global  _start

        section .data align=32
gravity: dd     3.7, 8.9, 9.8, 3.7, 23.1, 9.0, 8.7, 11.0 ; m/s²
mass:   dd      70.0                    ; kg
names:  db      "Mercury Venus   Earth   Mars    "
        db      "Jupiter Saturn  Uranus  Neptune "
row:    db      "             N", 10

        section .bss align=32
weight: resd    8

        section .text
_start: vbroadcastss ymm0, [mass]       ; eight copies
        vmulps  ymm0, ymm0, [gravity]   ; eight products
        vcvtps2dq ymm0, ymm0            ; rounded to integers
        vmovdqa [weight], ymm0

        lea     rbx, [weight]
        lea     rbp, [names]
next:   mov     rax, [rbp]              ; a name has eight bytes
        mov     [row], rax
        mov     dword [row + 8], "    "
        mov     eax, [rbx]
        lea     rsi, [row + 12]
        mov     ecx, 10
digit:  xor     edx, edx                ; from the last digit
        div     ecx
        add     dl, '0'
        dec     rsi
        mov     [rsi], dl
        test    eax, eax
        jnz     digit

        mov     eax, 1                  ; write the row
        mov     edi, 1
        lea     rsi, [row]
        mov     edx, 15
        syscall
        add     rbx, 4
        add     rbp, 8
        cmp     rbx, weight + 32
        jb      next

        mov     eax, 60                 ; exit
        xor     edi, edi
        syscall
