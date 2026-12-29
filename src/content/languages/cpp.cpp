// A torus drawn by ray marching
#include <algorithm>
#include <cmath>
#include <print>

struct Vec {
  double x, y, z;
  Vec operator+(Vec v) { return {x + v.x, y + v.y, z + v.z}; }
  Vec operator*(double k) { return {x * k, y * k, z * k}; }
  double operator*(Vec v) { return x * v.x + y * v.y + z * v.z; }
  Vec tilted() { return {x, (y - z) * 0.7, (y + z) * 0.7}; }
};

int main() {
  Vec light = Vec{-4, 5, -8}.tilted(), ray = Vec{0, 0, 1}.tilted();
  const char* shades[] = {"░", "▒", "▓", "█"};
  for (double y = 1.3; y > -1.3; y -= 0.21, std::println())
    for (double x = -1.45; x < 1.45; x += 0.088) {
      Vec p = Vec{x, y, -2}.tilted(), normal{};
      double distance = 1;
      // Advance by the distance to the surface until it is reached.
      for (int step = 0; step < 30 && distance > 0.01; step++) {
        double r = std::hypot(p.x, p.y);
        normal = {p.x - p.x / r, p.y - p.y / r, p.z};
        distance = std::sqrt(normal * normal) - 0.45;
        p = p + ray * distance;
      }
      int shade = std::clamp(normal * light + 1, 0.0, 3.0);
      if (distance > 0.01) std::print(" ");
      else std::print("\033[33m{}\033[m", shades[shade]);
    }
}
