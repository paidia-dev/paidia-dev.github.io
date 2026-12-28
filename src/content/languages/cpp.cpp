#include <print>
#include <ranges>

namespace views = std::views;

int main() {
    auto even = [](int n) { return n % 2 == 0; };
    auto square = [](int n) { return n * n; };

    // The list has no end: only what is taken is computed.
    auto squares = views::iota(1) | views::filter(even)
                 | views::transform(square) | views::take(6);
    std::println("{}", squares);
}
