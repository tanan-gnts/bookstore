
# Implementation Plan: Atomic Book Purchase

**Feature:** 002-purchase  
**Status:** Approved specification; implementation pending

## 1. Objective

Extend the existing Online Bookstore application with full-text search and an atomic purchase workflow while preserving the approved Session 1 functionality.

## 2. Existing Architecture

- Frontend: React, TypeScript, Vite.
- Backend: Cloudflare Worker.
- Database: Cloudflare D1 (SQLite).
- Existing database: `bookstore-db`.
- Existing migration: `migrations/0001_initial.sql`.
- Existing API: catalog, categories, book search, and book details.

## 3. Implementation Phases

### Phase 1 — Database and FTS5
1. Inspect the existing database schema and constraints.
2. Add an FTS5 virtual table for book search.
3. Add synchronization triggers for INSERT, UPDATE, and DELETE.
4. Backfill existing books into the FTS5 index.
5. Verify synchronization and preserve Session 1 search behavior.

### Phase 2 — Purchase Backend
1. Implement purchase input validation.
2. Check the local write guard.
3. Retrieve authoritative book prices from D1.
4. Validate customer and inventory.
5. Implement atomic inventory deduction and order creation using D1 batch.
6. Implement request-key idempotency.
7. Insert one `order.created` event transactionally.
8. Implement structured API errors.

### Phase 3 — Purchase Frontend
1. Create `PurchaseForm`.
2. Create `OrderReceipt`.
3. Generate and retain an idempotency request key.
4. Submit purchase requests.
5. Display loading, success, sold-out, and conflict states.
6. Refresh inventory after successful purchase.

### Phase 4 — Verification
1. Test normal purchases.
2. Test sold-out purchases.
3. Test invalid customers, books, and quantities.
4. Test idempotent retries and conflicting payloads.
5. Test the write guard.
6. Test transaction rollback.
7. Run 20 independent concurrency trials.
8. Verify inventory and outbox records directly in D1.
9. Run existing frontend and backend tests.
10. Build the production frontend bundle.

## 4. Technical Constraints

- D1 remains the authoritative data source.
- Use parameterized SQL.
- Use database constraints to protect inventory integrity.
- Use D1 batch operations for atomic purchase processing.
- Do not perform remote database operations.
- Do not deploy.
- Preserve Session 1 search behavior.

## 5. Expected Deliverables

- FTS5 migration and synchronization triggers.
- Updated Search API.
- Purchase service and Worker API.
- `PurchaseForm` component.
- `OrderReceipt` component.
- Automated tests and concurrency evidence.
- Updated specification and traceability documentation.
