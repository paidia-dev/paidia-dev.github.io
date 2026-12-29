-- Two trains as coroutines
local track = 30 -- length in km

-- Yields the train's position once a minute.
local function train(position, speed, stops)
  return coroutine.wrap(function()
    while true do
      for _ = 0, stops[position] or 0 do coroutine.yield(position) end
      position = position + speed
    end
  end)
end

local express = train(0, 2, {})
local slow = train(track, -1, { [24] = 3 }) -- stops for 3 min at km 24

local minute, a, b = 0, express(), slow()
while a < b do
  local rails = ("·"):rep(b - a - 1)
  print(("%2d %s►%s◄"):format(minute, (" "):rep(a), rails))
  minute, a, b = minute + 1, express(), slow()
end
print(("They meet after %d min, at km %d."):format(minute, a))
