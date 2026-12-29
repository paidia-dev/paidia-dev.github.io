# Three voting methods: the same
# 21 ballots, three winners
ballots = [
  {8, ~w(tea cocoa coffee)},
  {7, ~w(coffee cocoa tea)},
  {6, ~w(cocoa coffee tea)}
]

defmodule Vote do
  # The drinks, sorted by votes. A ballot counts for the drink
  # that it ranks highest among them.
  def order(ballots, drinks) do
    best = fn likes -> Enum.find(likes, &(&1 in drinks)) end
    votes = for {n, likes} <- ballots, _ <- 1..n, do: best.(likes)
    Enum.sort_by(drinks, &Enum.count(votes, fn v -> v == &1 end), :desc)
  end

  def most(ballots, drinks), do: ballots |> order(drinks) |> hd()

  # Drops the last drink until one is left.
  def runoff(_, [winner]), do: winner

  def runoff(ballots, drinks) do
    runoff(ballots, ballots |> order(drinks) |> Enum.drop(-1))
  end

  # The drink that beats every other one in a duel.
  def duels(ballots, drinks) do
    Enum.find(drinks, fn a ->
      Enum.all?(drinks -- [a], fn b -> most(ballots, [a, b]) == a end)
    end)
  end
end

drinks = ~w(tea coffee cocoa)
IO.puts("Most first choices:  #{Vote.most(ballots, drinks)}")
IO.puts("Instant runoff:      #{Vote.runoff(ballots, drinks)}")
IO.puts("Wins every duel:     #{Vote.duels(ballots, drinks)}")
