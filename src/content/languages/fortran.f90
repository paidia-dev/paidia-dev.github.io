! Heat diffusion in a metal plate
program heat
  implicit none
  integer, parameter :: n = 34
  character(*), parameter :: shades(0:4) = & ! from cold to hot
    ["[34m░", "[36m▒", "[32m▒", "[33m▓", "[31m█"]
  real :: plate(0:n+1, 0:n+1)
  logical :: source(n, n)
  integer :: step, i, j

  source = .false.
  source(9:12, 6:12) = .true.
  source(21:25, 22:26) = .true.

  plate = 0
  do step = 1, 200
    ! Each point takes the mean of its four neighbours.
    plate(1:n, 1:n) = 0.25 * (plate(0:n-1, 1:n) + plate(2:n+1, 1:n) &
                            + plate(1:n, 0:n-1) + plate(1:n, 2:n+1))
    where (source) plate(1:n, 1:n) = 100
  end do

  do i = 2, n, 2
    print '(*(a))', (achar(27), shades(int(plate(i, j) / 21)), j = 1, n)
  end do
end program heat
