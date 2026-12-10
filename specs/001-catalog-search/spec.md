
# Feature: Atomic Book Purchase

**Status:** Draft — pending review and approval  
**Branch:** `feature/002-purchase`

## 1. User Story

As a bookstore customer,

I want to purchase a selected book,

so that I can receive an accurate order receipt without creating duplicate orders or invalid inventory.

## 2. Scope

### In scope
- Purchase one book type per order.
- Validate customer, book, and quantity.
- Retrieve the authoritative price from D1.
- Decrease inventory atomically.
- Prevent purchases when inventory is insufficient.
- Prevent duplicate orders through an idempotency request key.
- Create an order event in the same transaction.
- Provide structured API errors.
- Provide a local write guard.
- Display purchase forms, receipts, and refreshed inventory.
- Implement FTS5 while preserving approved Session 1 search behavior.

### Out of scope
- Real payment processing.
- Real customer account registration or authentication.
- Cloudflare Queues (deferred to Session 3).
- Durable Objects as an inventory authority.
- Remote database operations and deployment.

## 3. Functional Requirements

### FR-01 — Purchase validation
The API must validate:
- Customer existence.
- Book existence.
- Quantity as a positive integer.
- Required request key.

Invalid requests must not mutate the database.

### FR-02 — Authoritative pricing
The purchase price must be retrieved from the database. The browser must not determine or submit the authoritative purchase price.

### FR-03 — Inventory integrity
A successful purchase must decrease stock by the purchased quantity.

Stock must never become negative. Database constraints and atomic D1 operations must enforce inventory integrity.

### FR-04 — Atomic purchase
The purchase operation must ensure that order creation, order-item creation, inventory deduction, and outbox event creation succeed or fail together.

Use Cloudflare D1 `DB.batch()` for the atomic operation.

### FR-05 — Insufficient inventory
If the requested quantity exceeds available stock, reject the purchase with HTTP 409.

No order, order item, or event may be created.

### FR-06 — Idempotency
Each purchase request must include a unique request key.

- First successful request: HTTP 201.
- Same key and same payload: return the original order receipt.
- Same key and different payload: HTTP 409 conflict.

A retry must not create another order or deduct stock again.

### FR-07 — Transactional outbox
Every successful order must create exactly one `order.created` event.

The event must be inserted in the same atomic transaction as the order.

Publishing events to Queues is outside Session 2 scope.

### FR-08 — Local write guard
When `WRITES_ENABLED` is not exactly `"true"`, purchase requests must return HTTP 403 without database mutation.

### FR-09 — Structured errors
Every non-2xx API response must use the standard error envelope.

### FR-10 — Purchase interface
The React interface must provide:
- `PurchaseForm`
- `OrderReceipt`
- Loading and error states.
- Sold-out error handling.
- Inventory refresh after successful purchase.
- Retry using the same request key.
- Distinction between an ordinary purchase error and an idempotency key conflict.

### FR-11 — Full-text search
Implement FTS5 for book search and maintain its index when books are inserted, updated, or deleted.

The implementation must preserve all approved Session 1 search requirements unless a documented and approved Change Request authorizes a behavior change.

## 4. Acceptance Criteria

| ID          | Acceptance criterion                                                                                     |
| ----------- | -------------------------------------------------------------------------------------------------------- |
| AC-ORDER-01 | Stock 5, purchase 1 → stock 4, one order, and one order item.                                            |
| AC-ORDER-02 | Purchasing a book with zero stock returns HTTP 409 without creating an order.                            |
| AC-ORDER-03 | Two concurrent purchases at stock 1 → exactly one succeeds.                                              |
| AC-ORDER-04 | Retrying the same key and payload returns the same receipt; a changed payload returns a conflict.        |
| AC-ORDER-05 | Every successful order creates exactly one `order.created` event.                                        |
| AC-ORDER-06 | A rejected purchase leaves no order, order item, or event rows.                                          |
| AC-ORDER-07 | Invalid customers, books, or quantities are rejected without database mutations.                         |
| AC-ORDER-08 | If `WRITES_ENABLED` is not `"true"`, return HTTP 403 without mutation.                                   |
| AC-ORDER-09 | Every non-2xx response uses the standard error envelope.                                                 |
| AC-UI-04    | A successful purchase displays a real receipt and refreshed inventory.                                   |
| AC-UI-05    | Display sold-out errors, refresh stock, retry using the same request key, and distinguish key conflicts. |

## 5. Business Rules and Proposed Decisions

| Question                                                  | Proposed decision                             |
| --------------------------------------------------------- | --------------------------------------------- |
| Can one order contain multiple types of books?            | No. One book type per order.                  |
| What quantities are allowed?                              | Positive integers.                            |
| Should the browser provide the purchase price?            | No. Retrieve the authoritative price from D1. |
| Are actual payments required?                             | No. Simulated purchases only.                 |
| What if the same key is reused with a different quantity? | Return HTTP 409.                              |
| Are real customer accounts required?                      | No. Synthetic demo customers only.            |
| Are Queues required in Session 2?                         | No. Implement them in Session 3.              |
| Are Durable Objects mandatory?                            | No. They are optional.                        |

## 6. Session 1 Search Requirements to Preserve

The existing approved search behavior must remain intact:

- Search book titles and authors.
- Literal substring matching.
- Case-insensitive English matching.
- Trim leading and trailing whitespace.
- Maximum query length: 100 characters.
- Maximum 10 results.
- Results ordered by ascending book ID.
- No duplicate results.
- Empty query returns HTTP 400.
- No matches returns HTTP 200 with an empty result.
- `%` and `_` are treated as literal characters.

FTS5 token matching does not inherently provide the same substring behavior as the existing `LIKE` search. The implementation must not silently change the approved behavior.

## 7. Resolved Technical Decisions

1. Preserve Session 1 literal substring search behavior. Integrate FTS5 without silently changing existing search results.
2. Idempotency payload comparison uses customer ID, book ID, and quantity.
3. The browser retains the request key in sessionStorage until success or an explicitly new purchase.
4. The Worker enforces WRITES_ENABLED === "true". Otherwise, return HTTP 403 without database mutation.

## 8. Approval

**Specification status:** Approved.

Implementation may proceed.

## 8. Constraints

- D1 remains the source of truth.
- Use parameterized SQL.
- Use database constraints for data integrity.
- Use atomic D1 batch operations for purchase processing.
- Do not perform remote database operations.
- Do not deploy the application.
- Do not modify approved Session 1 requirements without a documented Change Request.

## 9. Approval

**Specification status:** Draft.

Implementation must not begin until this specification has been reviewed and explicitly approved.
