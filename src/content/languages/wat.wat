;; WebAssembly's text format: the greatest common divisor, by Euclid
(module
  (func $gcd (param $a i32) (param $b i32) (result i32)
    (if (i32.eqz (local.get $b))
      (then (return (local.get $a))))
    ;; The tail call needs no stack.
    (return_call $gcd
      (local.get $b)
      (i32.rem_u (local.get $a) (local.get $b))))

  (func (export "main") (result i32)
    (call $gcd (i32.const 252) (i32.const 105))))
