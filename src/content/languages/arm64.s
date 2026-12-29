// Bubble sort of a word's letters,
// printed before each pass
        .data
word:   .ascii  "SPARKLE\n"
        .equ    letters, . - word - 1

        .text
        mov     x9, #letters        // passes left
pass:   mov     x0, #1              // write the word
        ldr     x1, =word
        mov     x2, #letters + 1
        mov     x8, #64
        svc     #0

        ldr     x0, =word
        subs    x9, x9, #1
        mov     x3, x9              // pairs in this pass
        b.eq    done
pair:   ldrb    w1, [x0]
        ldrb    w2, [x0, #1]
        cmp     w1, w2
        csel    w4, w1, w2, lo      // the smaller letter
        csel    w5, w2, w1, lo      // the larger letter
        strb    w4, [x0], #1
        strb    w5, [x0]
        subs    x3, x3, #1
        b.ne    pair
        b       pass

done:   mov     x0, #0              // exit
        mov     x8, #93
        svc     #0
