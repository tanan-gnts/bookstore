# Requirements Traceability and Verification

**Project:** Online Bookstore  
**Verification environment:** Local Cloudflare Worker and D1  
**Last updated:** 2026-12-10

## 1. Specification integrity

The files under `specs/001-catalog-search/` contain Atomic Book Purchase (002-purchase) material rather than the catalog/search specification. The original catalog/search acceptance criteria cannot be reliably reconstructed from these files.

This is a documentation defect. Catalog/search acceptance criteria are therefore not assigned invented IDs or PASS statuses here.

The purchase requirements are documented in `specs/002-purchase/`.

## 2. Automated verification

| Verification | Result | Evidence |
|---|---|---|
| TypeScript type check | PASS | `npx tsc --noEmit` completed without errors. |
| Automated tests | PASS | `npm test -- --run`: 2 test files, 9 tests passed. |
| Production build | PASS | `npm run build` completed successfully. |
| GitHub Actions CI configuration | CREATED — NOT RUN | `.github/workflows/ci.yml`; requires a GitHub Actions run for execution evidence. |

### Automated test coverage

`test/index.spec.ts`:
- Database health endpoint.
- Empty search query rejection.
- Unsupported HTTP method rejection.
- Recommendation request without client IP.

`test/recommendations.spec.ts`:
- Recommendation rate limiting.
- Recommendation IDs validated against D1 results.
- Empty database results.
- Malformed AI response handling.
- Malformed Vectorize ID handling.

There are currently no dedicated automated purchase or course-textbook test files.

## 3. Purchase acceptance criteria

The following criteria are from `specs/002-purchase/spec.md`.

| Acceptance criterion | Implementation / evidence | Status |
|---|---|---|
| AC-ORDER-01 — Successful purchase updates stock and creates order and item | Purchase implementation exists; no isolated acceptance test recorded here. | NOT VERIFIED |
| AC-ORDER-02 — Zero-stock purchase returns 409 | No isolated execution evidence recorded. | NOT VERIFIED |
| AC-ORDER-03 — Concurrent purchases allow only one success | Concurrency trials not run. | NOT RUN |
| AC-ORDER-04 — Idempotent replay and changed-payload conflict | Implementation exists; no isolated acceptance test recorded here. | NOT VERIFIED |
| AC-ORDER-05 — Exactly one order.created event | Local totals show 8 orders and 8 order events; per-order event uniqueness not independently verified. | PARTIAL |
| AC-ORDER-06 — Rejected purchase leaves no records | No isolated rollback test recorded. | NOT VERIFIED |
| AC-ORDER-07 — Invalid customer, book, and quantity rejected | No complete acceptance test recorded. | NOT VERIFIED |
| AC-ORDER-08 — Disabled write guard returns 403 | Write guard exists; disabled-state execution not recorded here. | NOT VERIFIED |
| AC-ORDER-09 — Standard error envelope | Existing API tests cover some error responses, not every purchase error. | PARTIAL |
| AC-UI-04 — Purchase receipt and refreshed inventory | No complete browser-level purchase verification recorded. | NOT VERIFIED |
| AC-UI-05 — Retry, sold-out, and key-conflict behavior | No complete browser-level acceptance verification recorded. | NOT VERIFIED |

## 4. Database integrity observations

Local D1 checks produced:

- Books with negative stock: 0.
- Foreign-key violations: none returned by `PRAGMA foreign_key_check`.
- Orders: 8.
- Order events: 8.
- Processed events: 8.
- Sales daily records: 6.

These results are database consistency observations, not proof of concurrency safety, exactly-once processing, or correctness of every individual purchase.

## 5. University textbook extension

The following manual checks were performed against the local database and application:

| Check | Evidence | Status |
|---|---|---|
| Course can have multiple books | CS201 linked to multiple books. | PASS |
| Book can belong to multiple courses | Book 1 linked to CS201 and CS302. | PASS |
| Duplicate course-book link rejected | Duplicate insert rejected by the composite primary key. | PASS |
| Course API returns linked books | Local API/UI returned course textbooks. | PASS |
| Unknown course returns 404 | `/api/courses/999/books` returned `NOT_FOUND`, HTTP 404. | PASS |
| Course selection in React UI | Local course selector and book display verified. | PASS |

## 6. Remaining verification work

- Recover or recreate and approve the original `001-catalog-search` specification.
- Add automated tests for purchase and course endpoints.
- Execute the purchase acceptance tests, including concurrency trials.
- Verify per-order outbox and processed-event relationships.
- Execute the GitHub Actions workflow and record its result.
- Perform a final specification-to-implementation review.

## 7. Scope and deployment

Verification described here was performed locally. No remote D1 database operation or application deployment is claimed.
