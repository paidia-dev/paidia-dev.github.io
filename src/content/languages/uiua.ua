# The Mandelbrot set. A large array of numbers is shown as a picture.
Size  ← 240
Axis  ← ÷Size⇡Size
Plane ← ⊞ℂ -1.25×2.5Axis -2×2.75Axis

# How long z² + c stays within 2 of 0, for each c
Rounds ← 40
Stays  ← ◌⍥⊃(+Plane˙×|+≤2⌵)Rounds Plane 0
Shade  ← ÷Rounds Stays

⍉[Shade ˙×Shade √Shade]
