Book[] books =
[
    new("Emma", "Austen", 1815),
    new("Persuasion", "Austen", 1817),
    new("Dracula", "Stoker", 1897),
];

var byAuthor = from book in books
               group book.Title by book.Author;

foreach (var titles in byAuthor)
    Console.WriteLine($"{titles.Key}: {string.Join(", ", titles)}");

record Book(string Title, string Author, int Year);
