enum Shape:
  case Circle(radius: Double)
  case Rectangle(width: Double, height: Double)

import Shape.*

def area(shape: Shape): Double = shape match
  case Circle(radius) => math.Pi * radius * radius
  case Rectangle(width, height) => width * height

@main def shapes() =
  for shape <- List(Circle(1), Rectangle(2, 3)) do
    println(f"$shape: ${area(shape)}%.2f")
