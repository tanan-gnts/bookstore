-- 0004_university_textbook_store.sql

CREATE TABLE courses (
    id INTEGER PRIMARY KEY,
    code TEXT NOT NULL UNIQUE,
    name TEXT NOT NULL
);

CREATE TABLE course_books (
    course_id INTEGER NOT NULL,
    book_id INTEGER NOT NULL,
    PRIMARY KEY (course_id, book_id),
    FOREIGN KEY (course_id) REFERENCES courses(id),
    FOREIGN KEY (book_id) REFERENCES books(id)
);

CREATE INDEX idx_course_books_book
ON course_books(book_id);
