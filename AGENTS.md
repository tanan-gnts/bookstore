# Online Bookstore — Agent Instructions

## 1. Repository

- The workspace root is the repository root.
- Run project commands from the workspace root.
- Do not access or modify files outside this project unless explicitly authorized.

## 2. Sources of Truth

- `specs/<feature>/spec.md` is the only approved functional requirement source.
- `.specify/memory/constitution.md` defines project principles and governance.
- `docs/llm-wiki/` contains knowledge notes, not requirements.
- If requirements are ambiguous, ask the student rather than making assumptions.
- Never silently change approved specifications.

## 3. Development Workflow

Work on one small feature at a time.

1. Identify the feature and its specification folder.
2. For a new feature, use `speckit-specify`. For an existing feature, read its `spec.md` first.
3. Identify ambiguities and present them as questions.
4. Propose specification changes as a diff. Write them only after student approval.
5. Run `speckit-plan`, then `speckit-tasks`.
6. Present `tasks.md` and wait for student approval.
7. Implement approved tasks only.
8. Run actual tests using `npx vitest run`.
9. Execute local SQL verification using Wrangler D1 commands.
10. Compare actual results against acceptance criteria.
11. If a missing requirement is discovered, stop and propose a specification change. Record approved changes in `docs/changes.md` using CHG identifiers.
12. Run `speckit-converge` before each project review.
13. Report changed files, commands executed, actual outputs, and unmet acceptance criteria.

## 4. Write Permissions

The following permissions apply:

- `specs/`: OpenClaw / Spec Kit may write after student approval.
- `.specify/memory/`: OpenClaw / Spec Kit may write after student approval.
- `src/`, `migrations/`, `tests/`, `sql/seed.sql`: OpenClaw may write within approved tasks.
- `docs/llm-wiki/raw/`: Student only. Agents may read but never modify.
- `docs/llm-wiki/wiki/`: Only the designated Wiki skill may write.
- `docs/ai-prompt-log.md`: Student only.
- `docs/reviews.md`: Student only.
- `docs/reflection.md`: Student only.
- `.agents/skills/`: Spec Kit generated files. Do not manually modify.
- `AGENTS.md`: Student only. Do not modify.

These are workflow permissions, not operating-system access controls. Always verify changes using Git diffs.

## 5. Technology Stack

Follow the approved architecture and implementation plan.

Current project technologies include:

- Cloudflare Workers
- Cloudflare D1
- Wrangler
- TypeScript
- Vitest

Use Cloudflare Queues, Workers AI, and Vectorize where required by approved specifications.

Do not introduce unnecessary frameworks, infrastructure, or dependencies.

## 6. Database and Transactional Integrity

- Preserve relational database integrity.
- Use appropriate primary keys, foreign keys, unique constraints, NOT NULL constraints, and CHECK constraints.
- Purchase operations must be atomic.
- Inventory must never become negative.
- Concurrent purchases must not oversell available inventory.
- Implement idempotency for purchase operations.
- Use the Outbox pattern for reliable order events.
- Verify database and transaction behavior through actual tests.

## 7. Security and Deployment Restrictions

- Never print, expose, or commit secrets.
- Never commit `.dev.vars`, API tokens, authentication credentials, or private keys.
- Never use real payment information.
- Never expose sensitive customer information in logs or test fixtures.
- Never run `wrangler deploy`.
- Never execute remote D1 migrations.
- The student is responsible for deployment and remote database operations.
- Remote database changes require explicit student authorization.
- Never delete files, data, or project resources without approval.
- Keep shell-command approval enabled.

## 8. Evidence and Completion

- Never invent test results, SQL output, or execution evidence.
- Report actual command output.
- A generated implementation is not automatically a completed feature.
- Every feature must satisfy its approved acceptance criteria.
- Report unmet requirements and failed tests honestly.
- Run Converge to identify mismatches between specifications and implementation.

## 9. Student Authority

The student retains final authority over:

- Requirements and specifications
- Architecture and database design
- Implementation scope
- Approval of task lists
- Specification changes
- Deployment and remote database operations
- Final project submission

When uncertain, stop and ask rather than making an irreversible decision.