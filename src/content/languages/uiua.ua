# A Voronoi diagram of random points: each pixel takes the colour
# of the nearest point.
Points ← 70
Size   ← 360

# Points and pixels are complex numbers.
Axis   ← ÷Size⇡Size
Places ← ℂ gen Points 1 gen Points 2
Dist   ← ⍉⊞(⌵-) Places ˙⊞ℂ Axis

Colours ← [
  0.10_0.30_0.65 0.05_0.55_0.60 0.95_0.65_0.10
  0.80_0.15_0.20 0.98_0.88_0.65
]
Cells ← ⊏ ◿5≡≡(⊢⍏)Dist Colours

# Black borders, where two points are about equally near
Near ← ≡≡(↙2⍆)Dist
Line ← >0.009≡≡/-Near
Fade ← -×2.5≡≡⊢Near 1.15
↧1××Line Fade Cells
