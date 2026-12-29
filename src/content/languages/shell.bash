cat >fruit.txt <<END
apple 3
pear 5
apple 4
fig 2
pear 1
END

# Add up the numbers of each fruit, the largest sum first.
awk '{ n[$1] += $2 } END { for (f in n) print n[f], f }' fruit.txt |
  sort -rn >sums.txt

# ShellCheck marks what is missing here: the quotes.
echo The most: $(head -n 1 sums.txt)
