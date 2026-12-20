CREATE TABLE IF NOT EXISTS books (
    id INT AUTO_INCREMENT PRIMARY KEY,
    title VARCHAR(255) NOT NULL,
    author VARCHAR(255) NOT NULL,
    publication_year INT NOT NULL,
    created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

INSERT INTO books (title, author, publication_year)
VALUES
    ('Clean Code', 'Robert C. Martin', 2008),
    ('The Pragmatic Programmer', 'David Thomas', 2019),
    ('Design Patterns', 'Erich Gamma', 1994),
    ('Refactoring', 'Martin Fowler', 1999),
    ('Code Complete', 'Steve McConnell', 2004);