# Feature Specification: Online Bookstore Catalog and Search

**Feature ID:** 001-catalog-search  
**Status:** Approved for implementation  
**Project:** Online Bookstore  
**Lab:** 1 — Session 1

## 1. Purpose

Develop the first working full-stack version of an online bookstore. Users must be able to browse books, view categories, search the catalog by keyword, and inspect individual book details.

The application must retrieve book information from the Cloudflare D1 relational database through the Cloudflare Worker API. The React frontend must display the actual API responses rather than use hardcoded catalog data.

## 2. Scope

### 2.1 In scope

- Relational database schema for the bookstore.
- Database migrations and seed data.
- Book catalog API.
- Category API.
- Individual book detail API.
- Keyword search by book title and author.
- React-based catalog and search interface.
- Loading, empty, and error states.
- Input validation and consistent JSON error responses.
- Automated tests and database verification.
- Documentation and evidence of implementation.

### 2.2 Out of scope

The following features belong to later laboratory sessions and will not be implemented in this feature:

- Purchase and checkout transactions.
- Order processing and inventory updates.
- Full-text search using FTS5.
- Durable Objects and Cloudflare Queues.
- Semantic search and vector databases.
- Retrieval-Augmented Generation (RAG).
- AI-powered recommendations.

## 3. User Stories

**US-01 — Browse the book catalog**

As a customer, I want to browse available books so that I can discover books in the bookstore.

**US-02 — Search for books**

As a customer, I want to search by book title or author so that I can find relevant books quickly.

**US-03 — View book information**

As a customer, I want to see a book's title, author, price, and stock quantity so that I can evaluate its availability.

**US-04 — View book details**

As a customer, I want to open an individual book's detail page so that I can inspect its information.

**US-05 — Receive search feedback**

As a customer, I want to receive clear feedback when no books match my search or when an error occurs.

## 4. Functional Requirements

### FR-01 — Database

The system must use Cloudflare D1 as its relational database.

The initial schema must contain six core tables:

1. `categories`
2. `books`
3. `customers`
4. `orders`
5. `order_items`
6. `order_events`

The schema must implement appropriate:

- Primary keys.
- Foreign keys.
- UNIQUE constraints.
- NOT NULL constraints.
- CHECK constraints.
- Indexes.

The database design must follow Third Normal Form (3NF).

Monetary values must be stored as integer cents. The current book price must be stored in `books.price_cents`, while the historical purchase price must be stored in `order_items.unit_price_cents`.

The `order_items` table must represent the many-to-many relationship between orders and books.

### FR-02 — Category API

The system must provide an endpoint to retrieve available book categories.

**Endpoint:** `GET /api/categories`

The response must be JSON and contain the category records.

### FR-03 — Book Catalog API

The system must provide an endpoint to retrieve books from D1.

**Endpoint:** `GET /api/books`

The response must contain book information, including:

- Book ID.
- Title.
- Author.
- Price in cents.
- Stock quantity.

### FR-04 — Book Detail API

The system must provide an endpoint to retrieve an individual book by its ID.

**Endpoint:** `GET /api/books/:id`

The system must return the requested book when it exists and an appropriate error response when it does not.

### FR-05 — Keyword Search

The system must provide keyword search through:

**Endpoint:** `GET /api/books/search?q={query}`

Search must examine both book titles and author names.

Search matching must be case-insensitive and use literal substring matching.

The search policy is:

| Rule                 | Requirement                        |
| -------------------- | ---------------------------------- |
| Search fields        | Book title and author              |
| Matching             | Case-insensitive literal substring |
| Maximum results      | 10                                 |
| Ordering             | Ascending book ID                  |
| Duplicate results    | Not permitted                      |
| Maximum query length | 100 characters                     |
| Empty query          | HTTP 400                           |
| No matching books    | HTTP 200 with an empty books array |

The search implementation must use parameterized SQL queries.

SQL wildcard characters `%` and `_` must be treated as literal characters rather than user-controlled wildcard operators.

Whitespace normalization is intentionally unspecified in this initial specification. It will be addressed through the documented `CHG-001` change after observing the initial implementation.

### FR-06 — Frontend

The system must provide a React-based user interface.

The interface must include:

- Book catalog.
- Book cards.
- Keyword search input.
- Individual book detail view.
- Loading state.
- Empty state.
- Error state.

The frontend must retrieve data through the Worker API. Search results must come from the backend rather than being filtered exclusively in the browser.

### FR-07 — API Error Handling

The API must return consistent JSON error responses.

The error response format must follow:

```json
{
  "error": {
    "code": "INVALID_INPUT",
    "message": "A search query is required."
  }
}
```

Appropriate HTTP status codes must be used for invalid input, missing resources, and server errors.

## 5. Acceptance Criteria

### Search

| ID           | Acceptance criterion                                                                                                 |
| ------------ | -------------------------------------------------------------------------------------------------------------------- |
| AC-SEARCH-01 | Searching for `database` returns books whose title or author contains the matching substring.                        |
| AC-SEARCH-02 | Searching for `DATABASE` returns the same matching results as `database`.                                            |
| AC-SEARCH-03 | A query with no matches returns HTTP 200 and `{ "books": [] }`.                                                      |
| AC-SEARCH-04 | A query matching more than 10 books returns no more than 10 results. The test must use at least 12 matching records. |
| AC-SEARCH-05 | An empty query returns HTTP 400.                                                                                     |
| AC-SEARCH-06 | Queries longer than 100 characters are rejected, and `%` and `_` are treated literally.                              |

### User interface

| ID       | Acceptance criterion                                                                                      |
| -------- | --------------------------------------------------------------------------------------------------------- |
| AC-UI-01 | The catalog displays actual book records retrieved from the D1-backed API.                                |
| AC-UI-02 | Searching sends a request to the Worker API, and the displayed result IDs match the API/database results. |
| AC-UI-03 | The interface supports book details and loading, empty, and error states.                                 |

## 6. Technical Constraints

- Backend: Cloudflare Workers.
- Database: Cloudflare D1.
- Frontend: React.
- Language: TypeScript.
- SQL must be parameterized.
- Database constraints must enforce data integrity.
- The application must be testable locally.
- Existing project configuration and database resources must be preserved.
- No production deployment or remote D1 migration is authorized as part of this lab.

## 7. Verification Requirements

The implementation must be verified through:

1. Automated unit tests.
2. Integration tests against the Worker and local D1 database.
3. SQL verification queries, including JOIN and GROUP BY.
4. `EXPLAIN QUERY PLAN` for relevant queries.
5. Database constraint verification.
6. Browser Network inspection to demonstrate that the frontend retrieves actual API data.
7. Acceptance-criteria traceability.

## 8. Definition of Done

This feature is complete when:

- All six core database tables are implemented.
- Database migrations and seed data execute successfully.
- All required API endpoints work.
- Keyword search follows the approved search policy.
- The React frontend displays actual database records.
- Required loading, empty, and error states work.
- Acceptance criteria are covered by tests.
- Database verification evidence is documented.
- The `CHG-001` whitespace behavior change is recorded, approved, implemented, and regression-tested.
- Documentation and Wiki deliverables are prepared.
- Changes are committed and pushed to the `feature/lab1-catalog-search` branch.

**Lab 1 must be completed and verified before beginning Lab 2.**