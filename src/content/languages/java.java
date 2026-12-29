// A league table from match results
String results = """
    Lions 3:1 Foxes
    Bears 2:2 Lions
    Foxes 2:0 Bears
    Otters 1:4 Lions
    Bears 3:0 Otters
    Foxes 1:1 Otters
    """;

record Row(String team, int points, int goals) {
    // 3 points for a win, 1 for a draw
    Row(String team, int goals) {
        this(team, goals > 0 ? 3 : goals == 0 ? 1 : 0, goals);
    }

    Row plus(Row that) {
        return new Row(team, points + that.points, goals + that.goals);
    }
}

// One row for each of the two teams
Stream<Row> rows(String result) {
    var part = result.split("[ :]");
    int goals = Integer.parseInt(part[1]) - Integer.parseInt(part[2]);
    return Stream.of(new Row(part[0], goals), new Row(part[3], -goals));
}

void main() {
    IO.println("Team   Pts  GD");
    results.lines().flatMap(this::rows)
        .collect(Collectors.toMap(Row::team, row -> row, Row::plus))
        .values().stream()
        .sorted(Comparator.comparing(Row::points)
            .thenComparing(Row::goals).reversed())
        .map(row -> "%-6s %3d %+3d  %s".formatted(
            row.team, row.points, row.goals, "●".repeat(row.points)))
        .forEach(IO::println);
}
