// Upcoming birthdays
var today = new DateOnly(2026, 12, 30);

Person[] people =
[
    new("Ada", new(1985, 11, 3)),
    new("Ben", new(2012, 2, 29)),
    new("Eva", new(2017, 1, 8)),
    new("Leo", new(1979, 1, 23)),
    new("Mia", new(1947, 5, 17)),
];

foreach (var p in people.OrderBy(person => person.NextBirthday(today)))
{
    var day = p.NextBirthday(today);
    int wait = day.DayNumber - today.DayNumber;
    int age = day.Year - p.Born.Year;
    Console.WriteLine(
        $"{wait,3} days  {day,-10:ddd d MMM} {p.Name} turns {age}");
}

record Person(string Name, DateOnly Born)
{
    // AddYears moves 29 February to the 28th in a common year.
    public DateOnly NextBirthday(DateOnly from)
    {
        int age = from.Year - Born.Year;
        var day = Born.AddYears(age);
        return day >= from ? day : Born.AddYears(age + 1);
    }
}
