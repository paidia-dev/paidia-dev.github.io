program system
  implicit none
  real :: a(3, 3), x(3)
  integer :: i

  a = reshape([2, 1, 0, 1, 2, 1, 0, 1, 2], [3, 3])
  x = matmul(a, [1.0, 2.0, 3.0])

  do i = 1, 3
    print '(3f5.1, a, f5.1)', a(i, :), "  | ", x(i)
  end do
  print '(a, f6.1)', "The sum of the squares:", sum(x**2)
end program system
