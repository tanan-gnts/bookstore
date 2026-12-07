# Implementation Plan: Online Bookstore Catalog and Search

**Feature ID:** 001-catalog-search  
**Project:** Online Bookstore  
**Lab:** 1 — Session 1  
**Status:** Proposed — awaiting approval

## 1. Objective

Implement a working full-stack online bookstore catalog and keyword search application using Cloudflare Workers, TypeScript, React and Cloudflare D1.

The implementation must follow the approved feature specification and the existing project constitution.

D1 is the authoritative source of book and inventory data. The Worker handles API requests, validation and SQL execution. React presents the returned data to the user.

## 2. Technical Architecture

### 2.1 Architecture Layers

| Layer         | Technology                                | Responsibility                        |
| ------------- | ----------------------------------------- | ------------------------------------- |
| Presentation  | React + TypeScript (TSX)                  | Catalog, search and book details      |
| Communication | Fetch API / HTTP                          | Requests and JSON responses           |
| Application   | Cloudflare Workers + TypeScript           | Routing, validation and SQL execution |
| Data          | Cloudflare D1 + SQL                       | Relational storage and queries        |
| Testing       | Existing Vitest setup, extended as needed | Unit and integration verification     |

### 2.2 Data Flow

1. The user opens the bookstore interface.
2. React requests the book catalog from the Worker.
3. The Worker executes a SQL query against D1.
4. D1 returns the matching records.
5. The Worker serializes the records into JSON.
6. React renders the returned data.

For keyword search:

1. The user enters a search keyword.
2. React sends a GET request to `/api/books/search?q=...`.
3. The Worker validates the query.
4. The Worker executes a parameterized SQL search against D1.
5. D1 returns matching books.
6. The Worker returns the results.
7. React updates the displayed search results.

Client-side filtering of a previously downloaded catalog must not replace database-side searching.

## 3. Database Design

### 3.1 Core Tables

The initial migration will create six relational tables:

| Table          | Purpose                                            |
| -------------- | -------------------------------------------------- |
| `categories`   | Stores book categories                             |
| `books`        | Stores book information, current prices and stock  |
| `customers`    | Stores synthetic customer identifiers              |
| `orders`       | Stores customer orders                             |
| `order_items`  | Stores books and quantities associated with orders |
| `order_events` | Stores events associated with orders               |

### 3.2 Integrity Requirements

The database design must use:

- Primary keys to identify records.
- Foreign keys to maintain referential integrity.
- UNIQUE constraints to prevent duplicate values and relationships where required.
- NOT NULL constraints for mandatory attributes.
- CHECK constraints to validate quantities, stock and monetary values.
- Indexes for relevant relationships and queries.
- Composite primary keys where appropriate.

The schema must follow Third Normal Form (3NF).

Monetary values must use integer cents. Current selling prices and historical purchase prices must remain separate.

### 3.3 Migration and Seed Data

Create:

- `migrations/0001_initial.sql`
- `sql/seed.sql`

The migration defines the six tables, relationships, constraints and indexes.

The seed file inserts synthetic categories, books and customers for local development and testing.

Migrations and seed data will be executed against the local D1 database only.

## 4. Backend Implementation

### 4.1 API Endpoints

| Method | Endpoint                      | Responsibility                    |
| ------ | ----------------------------- | --------------------------------- |
| GET    | `/api/health`                 | Verify Worker and D1 connectivity |
| GET    | `/api/categories`             | Retrieve categories               |
| GET    | `/api/books`                  | Retrieve the book catalog         |
| GET    | `/api/books/search?q={query}` | Search by title or author         |
| GET    | `/api/books/:id`              | Retrieve individual book details  |

The exact `/api/books/search` route must be matched before the dynamic `/api/books/:id` route.

### 4.2 Search Implementation

The Worker will execute a parameterized SQL query against D1.

The query will:

- Search title and author.
- Use case-insensitive English matching.
- Use literal substring matching.
- Escape `%` and `_` as literal search characters.
- Return no more than 10 unique books.
- Order results by ascending book ID.

Input validation will enforce the approved 100-character maximum and HTTP 400 behavior for an empty query.

Surrounding whitespace behavior will be implemented only after the approved `CHG-001` specification change.

### 4.3 API Response Format

Successful responses must use JSON.

Book catalog and search responses will follow this structure:

```json
{
  "books": [
    {
      "id": 1,
      "title": "Database Systems",
      "author": "Alex Kim",
      "priceCents": 3900,
      "stock": 5
    }
  ]
}
```

Unsuccessful responses must use the approved error envelope:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "Search query is required."
  }
}
```

## 5. Frontend Implementation

### 5.1 Main Components

| Component           | Responsibility                         |
| ------------------- | -------------------------------------- |
| `App.tsx`           | Main application composition           |
| `BookCatalog.tsx`   | Retrieves and displays catalog records |
| `BookCard.tsx`      | Displays an individual book summary    |
| `KeywordSearch.tsx` | Accepts and submits search queries     |
| `BookDetail.tsx`    | Displays individual book information   |

### 5.2 Shared Client Files

- `client/main.tsx` — React application entry point.
- `client/api.ts` — Worker API communication.
- `client/types.ts` — Shared TypeScript data types.

### 5.3 UI States

The interface must support:

- Loading state while retrieving data.
- Normal catalog and search results.
- Empty state when no results are found.
- Error state when an API request fails.
- Individual book detail view.

The frontend must obtain authoritative book information from the Worker API.

### 5.4 Build Integration

Use the existing project configuration as the starting point.

Add or adjust the frontend build tooling only as necessary to compile React TSX and serve the generated browser assets through the existing Cloudflare Worker project.

Do not manually create generated JavaScript assets.

## 6. Testing Strategy

### 6.1 Database Tests

Verify:

- All six tables exist.
- Primary and foreign keys work.
- UNIQUE, NOT NULL and CHECK constraints work.
- Seed data is inserted correctly.
- JOIN and GROUP BY queries return expected results.
- Relevant query plans can be inspected using `EXPLAIN QUERY PLAN`.

### 6.2 API Tests

Verify:

- Health endpoint.
- Category retrieval.
- Catalog retrieval.
- Book detail retrieval.
- Valid keyword searches.
- Case-insensitive searches.
- Empty search input.
- Unmatched searches.
- Maximum result limit.
- Maximum query length.
- Literal `%` and `_` matching.
- Consistent error responses.

### 6.3 UI Tests

Verify:

- Catalog displays actual API records.
- Search requests reach the Worker API.
- Displayed results correspond to database results.
- Book details can be viewed.
- Loading, empty and error states render correctly.

### 6.4 Acceptance Criteria Traceability

Every acceptance criterion in `spec.md` must be linked to an implementation task and a corresponding verification result.

Tests must be executed before they are reported as passing.

## 7. Development Sequence

Implementation will follow this order:

1. Review and approve the plan and data model.
2. Create the initial SQL migration.
3. Prepare synthetic seed data.
4. Execute the migration and seed against local D1.
5. Verify database relationships, constraints and SQL queries.
6. Implement the Worker API endpoints.
7. Implement parameterized keyword search.
8. Implement shared TypeScript types and API communication.
9. Implement React catalog and search components.
10. Implement book details and UI states.
11. Execute database, API and UI tests.
12. Complete the `CHG-001` whitespace change and regression tests.
13. Document evidence and update the Project Wiki.

## 8. Scope Restrictions

This implementation plan covers Lab 1 only.

Do not implement:

- Purchase and checkout transactions.
- FTS5.
- Durable Objects.
- Cloudflare Queues.
- Vectorize.
- Workers AI.
- RAG.

These features belong to later