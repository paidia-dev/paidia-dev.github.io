# Feedback for Wordle-style guesses
def feedback(guess, answer)
  pairs = guess.chars.zip(answer.chars)
  unmatched = pairs.reject { |g, a| g == a }.map(&:last)

  pairs.map do |g, a|
    next "🟩" if g == a
    next "⬜" unless unmatched.include?(g)
    unmatched.delete_at(unmatched.index(g)) # each letter counts once
    "🟨"
  end
end

%w[apple salon melon lemon].each do |guess|
  letters = guess.upcase.chars.join(" ")
  puts "#{letters}   #{feedback(guess, "lemon").join}"
end
