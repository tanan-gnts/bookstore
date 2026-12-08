
-- 0002_fts5_search.sql
-- FTS5 full-text index for book titles and authors.

-- 1. Create the FTS5 virtual table.
CREATE VIRTUAL TABLE books_fts USING fts5(
    title,
    author,
    content='books',
    content_rowid='id'
);

-- 2. Populate the index with existing books.
INSERT INTO books_fts(books_fts) VALUES ('rebuild');

-- 3. Keep the index synchronized when books are inserted.
CREATE TRIGGER books_fts_insert
AFTER INSERT ON books
BEGIN
    INSERT INTO books_fts(rowid, title, author)
    VALUES (new.id, new.title, new.author);
END;

-- 4. Keep the index synchronized when books are updated.
CREATE TRIGGER books_fts_update
AFTER UPDATE ON books
BEGIN
    INSERT INTO books_fts(books_fts, rowid, title, author)
    VALUES ('delete', old.id, old.title, old.author);

    INSERT INTO books_fts(rowid, title, author)
    VALUES (new.id, new.title, new.author);
END;

-- 5. Keep the index synchronized when books are deleted.
CREATE TRIGGER books_fts_delete
AFTER DELETE ON books
BEGIN
    INSERT INTO books_fts(books_fts, rowid, title, author)
    VALUES ('delete', old.id, old.title, old.author);
END;
