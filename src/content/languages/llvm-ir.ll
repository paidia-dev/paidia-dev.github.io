@text = constant [7 x i8] c"%d %d\0A\00"
declare i32 @printf(ptr, ...)
define i32 @main() {
  br label %loop
loop:
  %n = phi i32 [ 1, %0 ], [ %next, %loop ]
  %square = mul i32 %n, %n
  call i32 (ptr, ...) @printf(ptr @text, i32 %n, i32 %square)
  %next = add i32 %n, 1
  %more = icmp sle i32 %next, 5
  br i1 %more, label %loop, label %done
done:
  ret i32 0
}
