record Item(String name, String kind, int price) {}

void main() {
    var items = List.of(
        new Item("apple", "fruit", 3), new Item("pear", "fruit", 4),
        new Item("carrot", "root", 2), new Item("fig", "fruit", 5));

    items.stream()
        .collect(Collectors.groupingBy(Item::kind, TreeMap::new,
            Collectors.summingInt(Item::price)))
        .forEach((kind, sum) -> IO.println(kind + ": " + sum));
}
