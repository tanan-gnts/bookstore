---
name: bookstore-sdd
description: Project-specific workflow for developing the Online Bookstore capstone using Spec Kit, Cloudflare Workers, D1, automated testing, and the project Wiki. Enforces student approval, evidence-based verification, and repository safeguards.
---

# Bookstore SDD Skill

## Purpose

Coordinate specification-driven development for the Online Bookstore capstone.

This skill supplements the repository's `AGENTS.md` and `.specify/memory/constitution.md`. It does not override either document or approved feature specifications.

## 1. Mandatory Context

Before starting any task:

1. Read `AGENTS.md`.
2. Read `.specify/memory/constitution.md`.
3. Read the relevant approved specification under `specs/`, if one exists.
4. Inspect the current Git status.
5. Identify the requested feature and its acceptance criteria.

If any required information is missing, report the gap and ask the student.

## 2. Specification-Driven Workflow

Use the following Spec Kit workflow:

1. Specify — create or update the feature specification.
2. Clarify — identify unresolved requirements and ask questions.
3. Plan — produce the technical implementation plan.
4. Tasks — generate small, verifiable implementation tasks.
5. Implement — execute only approved tasks.
6. Verify — run tests and inspect actual results.
7. Converge — compare the implementation against approved specifications.

Use the corresponding generated skills in `.agents/skills/`.

Never skip approval gates.

## 3. Student Approval

The student retains final authority.

- Present proposed requirement changes before writing them.
- Wait for explicit approval before changing approved specifications.
- Present implementation plans and task lists for approval.
- Never expand implementation scope without permission.
- Ask questions when requirements are ambiguous.
- Do not interpret silence as approval.

## 4. Database and Business Logic

Prioritize database integrity and transactional correctness.

Verify, where applicable:

- Primary and foreign keys.
- Unique, NOT NULL, and CHECK constraints.
- Referential integrity.
- Atomic order creation and inventory updates.
- Prevention of negative inventory.
- Concurrent purchase correctness.
- Idempotent purchase requests.
- Reliable order-event processing using the Outbox pattern.

Do not claim these properties are implemented without actual verification.

## 5. Testing and Evidence

Use actual project commands and outputs.

- Run `npx vitest run` for automated tests.
- Use Wrangler for local D1 operations.
- Test both successful and failure scenarios.
- Record actual results.
- Link tests to acceptance criteria.
- Report failed tests and unmet requirements.
- Never fabricate SQL output, test results, screenshots, or execution evidence.

A task is not complete merely because code was generated.

## 6. Cloudflare Safety

- Use the configured local Cloudflare development environment.
- Preserve the existing D1 databases and their contents.
- Never execute remote D1 migrations independently.
- Never run `wrangler deploy`.
- Ask the student to perform deployment and remote database operations.
- Never print, commit, or expose secrets.
- Never use real payment information.

## 7. Project Wiki

The Wiki is a knowledge repository, not a requirements source.

Sources:

- `docs/llm-wiki/raw/` — read-only evidence.
- `specs/` — approved functional requirements.
- `docs/llm-wiki/wiki/` — generated and maintained knowledge pages.

Follow `docs/llm-wiki/WIKI-RULES.md` when it exists.

The Wiki skill may write only inside `docs/llm-wiki/wiki/`.

Cite source file paths for technical claims. Mark unsupported information as "Not verified".

## 8. Git Discipline

Before and after every implementation task:

1. Inspect `git status`.
2. Review the intended files.
3. Avoid unrelated changes.
4. Inspect `git diff`.
5. Report all changed files.
6. Never discard or overwrite student work without explicit approval.

Do not commit or push unless the student requests it.

## 9. Completion Report

For every completed task, report:

- Objective.
- Files read.
- Files created or modified.
- Commands executed.
- Actual test results.
- Acceptance criteria satisfied.
- Remaining issues.
- Whether student approval is required for the next step.

Be precise about what was verified and what remains unverified.