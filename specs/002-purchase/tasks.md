
# Implementation Tasks: Atomic Book Purchase

**Feature:** 002-purchase  
**Status:** Approved specification; implementation pending

## Phase 1 — Environment and Existing Schema

- [ ] T001 — Verify current branch, Git status, and existing application.
- [ ] T002 — Verify existing database tables, columns, indexes, and constraints.
- [ ] T003 — Run existing type checks, tests, and production build.

## Phase 2 — FTS5 Search

- [ ] T004 — Create an FTS5 migration for book titles and authors.
- [ ] T005 — Backfill existing books into the FTS5 index.
- [ ] T006 — Create INSERT, UPDATE, and DELETE synchronization triggers.
- [ ] T007 — Integrate FTS5 into the Search API while preserving Session 1 behavior.
- [ ] T008 — Verify search indexing and synchronization.

## Phase 3 — Purchase Backend

- [ ] T009 — Implement purchase request validation.
- [ ] T010 — Implement the `WRITES_ENABLED` write guard.
- [ ] T011 — Implement authoritative price retrieval from D1.
- [ ] T012 — Implement atomic inventory deduction and order creation.
- [ ] T013 — Implement idempotency and request-key conflict handling.
- [ ] T014 — Implement transactional `order.created` outbox insertion.
- [ ] T015 — Implement the standard API error envelope.
- [ ] T016 — Implement POST `/api/orders`.

## Phase 4 — Purchase Frontend

- [ ] T017 — Create `PurchaseForm`.
- [ ] T018 — Create `OrderReceipt`.
- [ ] T019 — Implement request-key persistence and retry handling.
- [ ] T020 — Display purchase success, loading, and error states.
- [ ] T021 — Refresh inventory after successful purchase.

## Phase 5 — Testing and Verification

- [ ] T022 — Test a successful purchase.
- [ ] T023 — Test zero-stock and insufficient-stock purchases.
- [ ] T024 — Test invalid customer, book, and quantity.
- [ ] T025 — Test same-key replay and changed-payload conflict.
- [ ] T026 — Test the disabled-write guard.
- [ ] T027 — Test transaction rollback and outbox consistency.
- [ ] T028 — Run 20 independent concurrency trials.
- [ ] T029 — Verify stock, orders, order items, and events directly in D1.
- [ ] T030 — Run FTS5 synchronization tests.
- [ ] T031 — Run existing automated tests and production build.
- [ ] T032 — Perform browser-level full-stack verification.

## Phase 6 — Completion

- [ ] T033 — Create a traceability matrix for all acceptance criteria.
- [ ] T034 — Record actual test results and evidence.
- [ ] T035 — Review specification and implementation consistency.
- [ ] T036 — Commit completed Lab 2 work to `feature/002-purchase`.

## Acceptance Criteria Mapping

| Tasks                        | Acceptance criteria |
| ---------------------------- | ------------------- |
| T012, T022                   | AC-ORDER-01         |
| T012, T023                   | AC-ORDER-02         |
| T012, T028                   | AC-ORDER-03         |
| T013, T025                   | AC-ORDER-04         |
| T014, T027                   | AC-ORDER-05         |
| T012, T027                   | AC-ORDER-06         |
| T009, T024                   | AC-ORDER-07         |
| T010, T026                   | AC-ORDER-08         |
| T015, T026                   | AC-ORDER-09         |
| T017, T018, T020, T021, T032 | AC-UI-04            |
| T019, T020, T025, T032       | AC-UI-05            |
