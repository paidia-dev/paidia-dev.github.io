words = %w[level ruby noon rails radar]

palindromes, others = words.partition { |word| word == word.reverse }

puts "Palindromes: #{palindromes.join(", ")}"
puts "Others: #{others.map(&:capitalize).join(", ")}"

3.downto(1) { |n| puts "#{n}…" }
puts "Go"
