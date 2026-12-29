# Pancake sorting: the only move
# reverses the first n elements.
stack = [3, 5, 2, 4, 1]  # sizes, from the top
stacks = [stack.copy()]


def flip(n):
    stack[:n] = reversed(stack[:n])
    stacks.append(stack.copy())


for size in range(len(stack), 1, -1):
    place = stack.index(size) + 1
    if place < size:
        if place > 1:
            flip(place)  # brings it to the top
        flip(size)  # brings it to its place

print(f"Sorted with {len(stacks) - 1} flips:\n")
pancakes = ["", "  █  ", " ▐█▌ ", " ███ ", "▐███▌", "█████"]
for layer in zip(*stacks):
    print("\033[33m" + " ".join(pancakes[size] for size in layer))
