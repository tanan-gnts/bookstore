# Implementation Tasks: Online Bookstore Catalog and Search

**Feature ID:** 001-catalog-search  
**Project:** Online Bookstore  
**Lab:** 1 — Session 1  
**Status:** Proposed — awaiting approval

## Task Progress

**Completed:** 0 / 15

Tasks must only be marked complete after the corresponding work has been implemented and verified.

## Phase 1 — Specification and Design

### T001 — Create and approve the project constitution

- [x] Verify the existing project constitution.
- [x] Confirm that the constitution covers database integrity, normalization, security, testing and human approval.
- [x] Preserve the approved constitution.

**Deliverable:** `.specify/memory/constitution.md`

### T002 — Approve the catalog/search specification

- [x] Define catalog and search requirements.
- [x] Define user stories and acceptance criteria.
- [x] Clarify the search policy.
- [ ] Review and approve the complete specification.

**Deliverable:** `specs/001-catalog-search/spec.md`

### T003 — Design the six-table relational model

- [ ] Review the six-table ERD.
- [ ] Verify primary keys and foreign keys.
- [ ] Verify cardinality and many-to-many relationships.
- [ ] Review UNIQUE, NOT NULL and CHECK constraints.
- [ ] Review normalization and 3NF.
- [ ] Review indexes and historical purchase prices.

**Deliverable:** `specs/001-catalog-search/data-model.md`

## Phase 2 — Database Implementation

### T004 — Create the initial SQL migration

- [ ] Create the `migrations/` directory if needed.
- [ ] Create `migrations/0001_initial.sql`.
- [ ] Define the six core tables.
- [ ] Add primary keys, foreign keys and constraints.
- [ ] Add the required indexes.

**Deliverable:** `migrations/0001_initial.sql`

### T005 — Prepare synthetic seed data

- [ ] Create the `sql/` directory if needed.
- [ ] Create `sql/seed.sql`.
- [ ] Insert synthetic categories.
- [ ] Insert at least 12 books matching a common search query for the maximum-results test.
- [ ] Insert synthetic customer records.
- [ ] Verify the seed data is internally consistent.

**Deliverable:** `sql/seed.sql`

### T006 — Apply the migration and seed locally

- [ ] Check the existing D1 configuration.
- [ ] Check local migration status.
- [ ] Apply the initial migration to local D1.
- [ ] Execute the seed file against local D1.
- [ ] Verify that the six tables exist.

**Verification:** Local D1 migration and seed execution results.

## Phase 3 — SQL Verification and Backend

### T007 — Verify JOIN, GROUP BY and query plans

- [ ] Execute a JOIN query involving books and categories.
- [ ] Execute a GROUP BY query.
- [ ] Verify foreign-key relationships.
- [ ] Test database constraints.
- [ ] Execute `EXPLAIN QUERY PLAN` for relevant queries.
- [ ] Save SQL verification evidence.

**Deliverable:** SQL verification results and evidence.

### T008 — Implement category, catalog and detail APIs

- [ ] Implement `GET /api/health`.
- [ ] Implement `GET /api/categories`.
- [ ] Implement `GET /api/books`.
- [ ] Implement `GET /api/books/:id`.
- [ ] Implement consistent JSON error responses.
- [ ] Verify the API endpoints against local D1.

**Deliverable:** Working Cloudflare Worker API.

### T009 — Implement parameterized keyword search

- [ ] Implement `GET /api/books/search?q={query}`.
- [ ] Search both title and author.
- [ ] Implement case-insensitive English matching.
- [ ] Implement literal substring matching.
- [ ] Escape `%` and `_` as literal characters.
- [ ] Enforce the 100-character maximum.
- [ ] Return no more than 10 results.
- [ ] Order results by ascending book ID.
- [ ] Reject empty queries with HTTP 400.
- [ ] Return HTTP 200 with an empty array when no matches exist.
- [ ] Verify SQL parameterization.

**Deliverable:** Working database-backed keyword search API.

## Phase 4 — React Frontend

### T010 — Implement shared TypeScript API types and client

- [ ] Create `client/types.ts`.
- [ ] Define shared book and category types.
- [ ] Create `client/api.ts`.
- [ ] Implement API request functions.
- [ ] Implement response and error handling.

**Deliverable:** Shared frontend types and API client.

### T011 — Implement React catalog and search

- [ ] Create `client/main.tsx`.
- [ ] Create `client/App.tsx`.
- [ ] Implement `BookCatalog.tsx`.
- [ ] Implement `BookCard.tsx`.
- [ ] Implement `KeywordSearch.tsx`.
- [ ] Connect the components to the Worker API.
- [ ] Verify that catalog and search data originate from D1.

**Deliverable:** Working React catalog and search interface.

### T012 — Implement book details and UI states

- [ ] Implement `BookDetail.tsx`.
- [ ] Display current price and stock.
- [ ] Implement loading state.
- [ ] Implement empty state.
- [ ] Implement error state.
- [ ] Verify book detail retrieval.

**Deliverable:** Complete catalog, search and detail interface.

## Phase 5 — Testing and Requirement Changes

### T013 — Run SQL, API and UI tests

- [ ] Test all required database constraints.
- [ ] Test category and catalog APIs.
- [ ] Test book detail API.
- [ ] Test AC-SEARCH-01 through AC-SEARCH-06.
- [ ] Test AC-UI-01 through AC-UI-03.
- [ ] Verify browser Network requests.
- [ ] Record actual test results.

**Deliverable:** Automated test results and acceptance-criteria traceability.

### T014 — Complete CHG-001 and regression tests

- [ ] Observe the initial whitespace behavior.
- [ ] Propose trimming surrounding whitespace.
- [ ] Define whitespace-only input as HTTP 400.
- [ ] Record the change in `docs/changes.md`.
- [ ] Obtain approval for the specification change.
- [ ] Update the specification.
- [ ] Implement the approved behavior.
- [ ] Run regression tests.

**Deliverable:** Approved and tested CHG-001 change record.

## Phase 6 — Documentation and Submission

### T015 — Record evidence and update the Project Wiki

- [ ] Record the development prompt log.
- [ ] Update the Wiki index and development log.
- [ ] Document architecture and design decisions.
- [ ] Record test results and lessons learned.
- [ ] Link relevant SQL and browser evidence.
- [ ] Review the final Git changes.
- [ ] Commit and push the verified Lab 1 implementation.

**Deliverable:** Documentation, evidence and GitHub updates.

## Lab 1 Completion Criteria

Lab 1 is complete when all 15 tasks have been verified, all required acceptance criteria pass, the application retrieves real data from local D1, and the documentation and evidence are prepared.

**Important:** Do not begin Lab 2 until Lab 1 has been reviewed and verified.

## Development Restrictions

- Use the existing project architecture and dependencies where possible.
- Use synthetic data only.
- Use local D1 for migration and testing.
- Do not deploy the application.
- Do not execute remote D1 migrations.
- Do not implement Session 2 or Session 3 features during Lab 1.
- Do not mark tasks complete based only on generated code or unexecuted tests.
