
# Data Model: Atomic Book Purchase

## 1. Existing Database

The application uses Cloudflare D1 (SQLite).

Existing tables:
- `categories`
- `books`
- `customers`
- `orders`
- `order_items`
- `order_events`

The existing schema must be inspected before creating additional database objects. Do not recreate existing tables unnecessarily.

## 2. Books

Existing fields relevant to purchasing:
- `id`
- `title`
- `price_cents`
- `stock`
- `category_id`

Integrity requirements:
- `stock` must be an integer.
- `stock` must never be negative.
- `price_cents` must be a non-negative integer.

## 3. Customers

Existing customer records are synthetic demo customers.

Purchases must reference an existing customer.

## 4. Orders

Relevant fields:
- `id`
- `customer_id`
- `request_key`
- `created_at`

Constraints:
- `customer_id` references `customers`.
- `request_key` must be unique.

The request key provides idempotency.

## 5. Order Items

Relevant fields:
- `order_id`
- `book_id`
- `quantity`
- `unit_price_cents`

Constraints:
- `order_id` references `orders`.
- `book_id` references `books`.
- `quantity` must be a positive integer.
- `unit_price_cents` must be a non-negative integer.
- One book type per order.

## 6. Transactional Outbox

Existing table: `order_events`.

Each successful purchase must insert exactly one event:

- `order_id`: associated order.
- `event_type`: `order.created`.
- `created_at`: event creation timestamp.

The event must be created in the same atomic transaction as the purchase.

## 7. FTS5 Search Index

Add an FTS5 virtual table for searchable book information.

Requirements:
- Index book titles and authors.
- Populate the index from existing books.
- Synchronize INSERT, UPDATE, and DELETE operations through triggers.
- Preserve approved Session 1 search behavior.
- Do not silently replace literal substring search with token-only search.

The exact FTS5 table and trigger definitions will be specified in the migration.

## 8. Purchase Transaction

A successful purchase must atomically:

1. Validate the customer and book.
2. Verify sufficient stock.
3. Deduct the requested quantity.
4. Create the order.
5. Create the order item using the database price.
6. Insert one `order.created` event.

If any required operation fails, no partial purchase may remain.

## 9. Idempotency

The unique `request_key` identifies a purchase attempt.

Compare:
- `customer_id`
- `book_id`
- `quantity`

Same key and same payload returns the original receipt.

Same key with a different payload returns HTTP 409.

## 10. Database Verification

After implementation, verify:

- Stock never becomes negative.
- Successful purchase creates one order and one order item.
- Rejected purchase creates no order, order item, or event.
- Each successful order has exactly one `order.created` event.
- Repeated requests do not deduct inventory twice.
- FTS5 index remains synchronized with the books table.
