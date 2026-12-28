"the cat and the dog and the bird"
|> String.split()
|> Enum.frequencies()
|> Enum.sort_by(fn {word, count} -> {-count, word} end)
|> Enum.each(fn {word, count} -> IO.puts("#{count} #{word}") end)

for x <- 1..15, y <- x..15, z <- y..15, x * x + y * y == z * z do
  {x, y, z}
end
|> IO.inspect(label: "Right triangles")
