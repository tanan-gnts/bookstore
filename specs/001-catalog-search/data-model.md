# Database Data Model: Online Bookstore

**Feature ID:** 001-catalog-search  
**Project:** Online Bookstore  
**Lab:** 1 — Session 1  
**Status:** Proposed — awaiting approval

## 1. Overview

The Online Bookstore uses a relational database consisting of six core tables:

1. `categories`
2. `books`
3. `customers`
4. `orders`
5. `order_items`
6. `order_events`

The database is implemented using Cloudflare D1, which uses SQLite.

The schema is designed to maintain data integrity through primary keys, foreign keys, UNIQUE constraints, NOT NULL constraints and CHECK constraints.

The design also prepares the database for purchase processing in Session 2 and event processing in Session 3. Those features will not be implemented during Lab 1.

## 2. Entity Relationship Diagram (ERD)

```mermaid
erDiagram
    categories ||--o{ books : contains
    customers ||--o{ orders : places
    orders ||--o{ order_items : contains
    books ||--o{ order_items : included_in
    orders ||--o{ order_events : generates

    categories {
        INTEGER id PK
        TEXT name UK
    }

    books {
        INTEGER id PK
        INTEGER category_id FK
        TEXT title
        TEXT author
        TEXT description
        INTEGER price_cents
        INTEGER stock
    }

    customers {
        INTEGER id PK
        TEXT demo_identifier UK
    }

    orders {
        INTEGER id PK
        INTEGER customer_id FK
        TEXT request_key UK
        TEXT created_at
    }

    order_items {
        INTEGER order_id PK, FK
        INTEGER book_id PK, FK
        INTEGER quantity
        INTEGER unit_price_cents
    }

    order_events {
        INTEGER id PK
        INTEGER order_id FK
        TEXT event_type
        TEXT created_at
        TEXT published_at
        TEXT processed_at
    }
```

## 3. Table Definitions

### 3.1 categories

**Purpose:** Stores the categories used to classify books.

| Column | Data type | Constraints      | Description                |
| ------ | --------- | ---------------- | -------------------------- |
| id     | INTEGER   | PRIMARY KEY      | Unique category identifier |
| name   | TEXT      | NOT NULL, UNIQUE | Category name              |

Each category can contain multiple books. Every book must reference one category.

### 3.2 books

**Purpose:** Stores book information, current selling prices and inventory quantities.

| Column      | Data type | Constraints                | Description                    |
| ----------- | --------- | -------------------------- | ------------------------------ |
| id          | INTEGER   | PRIMARY KEY                | Unique book identifier         |
| category_id | INTEGER   | NOT NULL, FOREIGN KEY      | References categories(id)      |
| title       | TEXT      | NOT NULL                   | Book title                     |
| author      | TEXT      | NOT NULL                   | Author name                    |
| description | TEXT      | NOT NULL, DEFAULT ''       | Book description               |
| price_cents | INTEGER   | NOT NULL, CHECK            | Current selling price in cents |
| stock       | INTEGER   | NOT NULL, DEFAULT 0, CHECK | Available inventory quantity   |

Integrity rules:

- `category_id` must reference an existing category.
- `price_cents` must be an integer greater than or equal to zero.
- `stock` must be an integer greater than or equal to zero.

### 3.3 customers

**Purpose:** Stores synthetic customer identifiers for educational testing.

| Column          | Data type | Constraints      | Description                   |
| --------------- | --------- | ---------------- | ----------------------------- |
| id              | INTEGER   | PRIMARY KEY      | Unique customer identifier    |
| demo_identifier | TEXT      | NOT NULL, UNIQUE | Synthetic customer identifier |

Only synthetic customer records are used in this project.

### 3.4 orders

**Purpose:** Stores customer order records.

| Column      | Data type | Constraints                         | Description               |
| ----------- | --------- | ----------------------------------- | ------------------------- |
| id          | INTEGER   | PRIMARY KEY                         | Unique order identifier   |
| customer_id | INTEGER   | NOT NULL, FOREIGN KEY               | References customers(id)  |
| request_key | TEXT      | NOT NULL, UNIQUE                    | Unique request identifier |
| created_at  | TEXT      | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Order creation timestamp  |

The UNIQUE constraint on `request_key` prepares the database for idempotent purchase requests in Session 2.

### 3.5 order_items

**Purpose:** Represents the many-to-many relationship between orders and books.

| Column           | Data type | Constraints                        | Description                    |
| ---------------- | --------- | ---------------------------------- | ------------------------------ |
| order_id         | INTEGER   | NOT NULL, PRIMARY KEY, FOREIGN KEY | References orders(id)          |
| book_id          | INTEGER   | NOT NULL, PRIMARY KEY, FOREIGN KEY | References books(id)           |
| quantity         | INTEGER   | NOT NULL, CHECK                    | Number of books purchased      |
| unit_price_cents | INTEGER   | NOT NULL, CHECK                    | Historical unit price in cents |

The composite primary key consists of `(order_id, book_id)`.

Integrity rules:

- `quantity` must be an integer greater than zero.
- `unit_price_cents` must be an integer greater than or equal to zero.
- Both foreign keys must reference existing records.

The composite primary key prevents the same book from appearing more than once as a separate item relationship within the same order.

### 3.6 order_events

**Purpose:** Stores events associated with orders and prepares the system for event-driven processing.

| Column       | Data type | Constraints                         | Description                 |
| ------------ | --------- | ----------------------------------- | --------------------------- |
| id           | INTEGER   | PRIMARY KEY                         | Unique event identifier     |
| order_id     | INTEGER   | NOT NULL, FOREIGN KEY               | References orders(id)       |
| event_type   | TEXT      | NOT NULL                            | Event type                  |
| created_at   | TEXT      | NOT NULL, DEFAULT CURRENT_TIMESTAMP | Event creation timestamp    |
| published_at | TEXT      | NULL allowed                        | Event publication timestamp |
| processed_at | TEXT      | NULL allowed                        | Event processing timestamp  |

A UNIQUE constraint on `(order_id, event_type)` prevents duplicate event types for the same order.

A NULL value in `published_at` or `processed_at` indicates that the event has not yet been published or processed.

The consumer-side tables `processed_events` and `sales_daily` are reserved for Session 3 and are not part of the initial migration.

## 4. Relationships and Cardinality

| Relationship          | Cardinality       | Explanation                                                                 |
| --------------------- | ----------------- | --------------------------------------------------------------------------- |
| categories → books    | One-to-Many (1:M) | One category can contain multiple books; each book belongs to one category. |
| customers → orders    | One-to-Many (1:M) | One customer can place multiple orders; each order references one customer. |
| orders → order_items  | One-to-Many (1:M) | One order can contain multiple order items.                                 |
| books → order_items   | One-to-Many (1:M) | One book can appear in multiple order items across different orders.        |
| orders → order_events | One-to-Many (1:M) | One order can generate multiple events.                                     |

### Many-to-Many Relationship

Orders and books have a many-to-many relationship:

- One order can contain multiple books.
- One book can appear in multiple orders.

The `order_items` table resolves this relationship by storing the foreign keys of both entities.

Its composite primary key is `(order_id, book_id)`.

## 5. Database Constraints

| Constraint            | Application                              | Purpose                                               |
| --------------------- | ---------------------------------------- | ----------------------------------------------------- |
| PRIMARY KEY           | All six tables                           | Uniquely identifies each record                       |
| FOREIGN KEY           | books, orders, order_items, order_events | Maintains referential integrity                       |
| UNIQUE                | categories.name                          | Prevents duplicate category names                     |
| UNIQUE                | customers.demo_identifier                | Prevents duplicate demo identifiers                   |
| UNIQUE                | orders.request_key                       | Prevents duplicate request identifiers                |
| UNIQUE                | order_events(order_id, event_type)       | Prevents duplicate event types for an order           |
| NOT NULL              | Required attributes                      | Prevents missing mandatory values                     |
| CHECK                 | books.price_cents                        | Prevents negative or non-integer prices               |
| CHECK                 | books.stock                              | Prevents negative or non-integer stock                |
| CHECK                 | order_items.quantity                     | Requires a positive integer quantity                  |
| CHECK                 | order_items.unit_price_cents             | Prevents negative or non-integer prices               |
| Composite PRIMARY KEY | order_items                              | Prevents duplicate book relationships within an order |

## 6. Indexes

The initial schema includes the following indexes:

| Index                  | Table and column     | Purpose                                         |
| ---------------------- | -------------------- | ----------------------------------------------- |
| `idx_books_category`   | books(category_id)   | Supports category-based book queries            |
| `idx_orders_customer`  | orders(customer_id)  | Supports customer order lookups                 |
| `idx_order_items_book` | order_items(book_id) | Supports queries involving books in order items |

Primary keys and UNIQUE constraints also create the relevant indexes through SQLite.

The effectiveness of relevant queries will be examined using `EXPLAIN QUERY PLAN`.

## 7. Normalization and Third Normal Form (3NF)

The database is designed to follow Third Normal Form.

### First Normal Form (1NF)

Each table contains atomic values. Multiple book IDs or category names are not stored in a single field.

### Second Normal Form (2NF)

Non-key attributes depend on the complete candidate key.

In `order_items`, the attributes `quantity` and `unit_price_cents` describe the relationship between a particular order and a particular book. They depend on the complete composite key `(order_id, book_id)`.

### Third Normal Form (3NF)

Non-key attributes depend on the key, the whole key and nothing but the key.

Category names are stored in `categories`, rather than being repeated in every book record. Book information is stored in `books`, rather than being duplicated across order records.

This separation reduces data redundancy and helps prevent update anomalies.

## 8. Current Price and Historical Purchase Price

The database distinguishes between:

- `books.price_cents`: the current selling price of a book.
- `order_items.unit_price_cents`: the price of the book at the time it was purchased.

For example, if a customer purchases a book for 3,900 cents and the current selling price later changes to 4,500 cents, the historical purchase price remains 3,900 cents.

This preserves the accuracy of historical order records.

All monetary values are stored as integer cents to avoid floating-point rounding errors.

## 9. Lab 1 Implementation Boundaries

During Lab 1:

- Create the six core tables.
- Implement the relationships and constraints.
- Create the specified indexes.
- Insert synthetic seed data.
- Verify the schema and SQL queries.

Do not implement purchase transactions or event processing during this stage.

Purchase processing belongs to Session 2. Queue consumers and related event-processing tables belong to Session 3.

## 10. Verification Checklist

- [ ] All six tables exist in local D1.
- [ ] Primary keys are correctly defined.
- [ ] Foreign keys reference the correct tables.
- [ ] UNIQUE constraints reject duplicate values.
- [ ] NOT NULL constraints reject missing required values.
- [ ] CHECK constraints reject invalid prices, stock and quantities.
- [ ] The `order_items` composite primary key prevents duplicate relationships.
- [ ] The three specified indexes exist.
- [ ] JOIN queries return the expected related records.
- [ ] GROUP BY queries return the expected aggregated results.
- [ ] `EXPLAIN QUERY PLAN` has been executed for relevant queries.
- [ ] Historical purchase prices remain independent of current book prices.
