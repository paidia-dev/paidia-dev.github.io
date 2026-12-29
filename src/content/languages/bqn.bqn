# Rule 30, an elementary cellular automaton: three cells decide
# the colour of the cell below them. Other rules: 90, 110, 184.
rule ← 30
size ← 33

# The new cell below 000, 001, 010 and so on up to 111
below ← 2 | ⌊rule ÷ 2⋆↕8
Next ← {below ⊏˜ +´ 4‿2‿1 × ¯1‿0‿1 ⌽¨ <𝕩}

# The first row has one cell in the middle.
start ← (⌊size÷2) = ↕size
rows ← > Next⍟(↕34) start

# Each character shows two rows.
two ← 1‿2 (+˝×)⎉1‿2 ∘‿2‿size ⥊ rows
•Out˘ two ⊏ " ▀▄█"
