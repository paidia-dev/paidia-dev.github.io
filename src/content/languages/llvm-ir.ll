; Multiplication by repeated addition.
; In Optimized, the loop is one mul.
@text = constant [14 x i8] c"365 * 24 = %d\00"
declare i32 @printf(ptr, ...)

define i32 @multiply(i32 %a, i32 %b) {
start:
  br label %loop
loop:
  %i = phi i32 [ 1, %start ], [ %i.next, %loop ]
  %sum = phi i32 [ 0, %start ], [ %sum.next, %loop ]
  %sum.next = add i32 %sum, %a
  %i.next = add i32 %i, 1
  %done = icmp eq i32 %i, %b
  br i1 %done, label %end, label %loop
end:
  ret i32 %sum.next
}

define i32 @main() {
  %product = call i32 @multiply(i32 365, i32 24)
  call i32 (ptr, ...) @printf(ptr @text, i32 %product)
  ret i32 0
}
