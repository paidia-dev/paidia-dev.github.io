-- A coroutine gives one number at a time and then waits.
local fibonacci = coroutine.wrap(function()
  local a, b = 0, 1
  while true do
    coroutine.yield(a)
    a, b = b, a + b
  end
end)

for n = 1, 8 do
  print(n, fibonacci())
end
