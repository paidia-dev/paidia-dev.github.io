CREATE TABLE books (title TEXT, year INTEGER, pages INTEGER);
INSERT INTO books VALUES
  ('Emma', 1815, 474),
  ('Frankenstein', 1818, 280),
  ('Dracula', 1897, 418),
  ('Dubliners', 1914, 152);

SELECT title, pages,
       sum(pages) OVER (ORDER BY year) AS so_far
FROM books
ORDER BY year;
