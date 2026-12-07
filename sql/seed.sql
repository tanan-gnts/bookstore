
-- seed.sql
-- Synthetic development data for the Online Bookstore

-- Categories
INSERT INTO categories (id, name)
VALUES
    (1, 'Database'),
    (2, 'Programming'),
    (3, 'Artificial Intelligence');

-- Books
INSERT INTO books (
    id,
    category_id,
    title,
    author,
    description,
    price_cents,
    stock
)
VALUES
    (1, 1, 'Database Systems', 'Alex Kim',
     'Introduction to relational database systems.', 3900, 5),

    (2, 1, 'Database Design', 'Sarah Lee',
     'Learn entity relationship diagrams and normalization.', 3200, 3),

    (3, 1, 'Database Management', 'Michael Chen',
     'Fundamentals of database management systems.', 4500, 6),

    (4, 1, 'Database Fundamentals', 'Emma Wilson',
     'Core concepts of relational databases.', 3500, 7),

    (5, 1, 'Database Architecture', 'James Miller',
     'An introduction to database architecture.', 5200, 4),

    (6, 1, 'Database Security', 'Olivia Davis',
     'Security principles for database systems.', 4100, 5),

    (7, 1, 'Database Administration', 'Noah Taylor',
     'Practical database administration techniques.', 4800, 3),

    (8, 1, 'Database Programming', 'Sophia Anderson',
     'Programming techniques for database applications.', 3900, 8),

    (9, 1, 'Database Optimization', 'Liam Thomas',
     'Query optimization and database performance.', 5500, 2),

    (10, 1, 'Database Concepts', 'Isabella Moore',
     'Essential concepts of relational database technology.', 3300, 9),

    (11, 1, 'Database Applications', 'Ethan Martin',
     'Building applications backed by relational databases.', 4400, 6),

    (12, 1, 'Database Engineering', 'Ava Garcia',
     'Engineering reliable and scalable database systems.', 5900, 4),

    (13, 2, 'React Basics', 'John Park',
     'Learn React components, props, and state.', 2900, 8),

    (14, 2, 'TypeScript Essentials', 'Anna Smith',
     'Learn typed application development.', 3500, 7),

    (15, 3, 'Introduction to Artificial Intelligence', 'David Brown',
     'Fundamentals of artificial intelligence.', 4500, 4);

-- Demo customers
INSERT INTO customers (id, demo_identifier)
VALUES
    (1, 'demo-student-001'),
    (2, 'demo-student-002');
