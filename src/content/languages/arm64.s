// The tenth Fibonacci number
        .data
text:   .ascii  "  \n"
        .text
        mov     x0, #0
        mov     x1, #1
        mov     x2, #10
loop:   add     x3, x0, x1
        mov     x0, x1
        mov     x1, x3
        subs    x2, x2, #1
        b.ne    loop

        mov     x4, #10                 // its two digits
        udiv    x5, x0, x4
        msub    x6, x5, x4, x0
        add     x5, x5, #'0'
        add     x6, x6, #'0'
        ldr     x1, =text
        strb    w5, [x1]
        strb    w6, [x1, #1]

        mov     x0, #1                  // write the three bytes
        mov     x2, #3
        mov     x8, #64
        svc     #0
        mov     x0, #0                  // exit
        mov     x8, #93
        svc     #0
