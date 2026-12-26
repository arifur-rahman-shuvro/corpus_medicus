# AGENTS.md — Universal Project Instructions

These instructions apply to every AI coding agent and human contributor working in this repository.

## 1. Understand the project before acting

At the start of every task, read:

1. `README.md`
2. `project/PROJECT_OVERVIEW.md`
3. `project/PROJECT_STATUS.md`
4. `project/NEXT_TASK.md`
5. The relevant section of `project/MASTER_ROADMAP.md`
6. Relevant architecture, content, design, or development documentation.
7. Existing code and tests related to the task, if implementation exists.

Do not assume that a previous conversation is available. The repository is the durable project memory.

## 2. Source-of-truth hierarchy

When information conflicts, use this order:

1. Explicit, latest owner-approved decision recorded in `project/APPROVAL_LOG.md`.
2. Approved architecture decision records and approved specifications.
3. `project/MASTER_ROADMAP.md` and the current phase plan.
4. Relevant domain documentation under `docs/`.
5. Current implementation and tests (which may reveal undocumented reality; report discrepancies).
6. Suggestions, drafts, old notes, and AI-generated proposals.

Never silently resolve a material conflict. Report it and request a decision.

## 3. Approval boundaries

Explicit owner approval is required before:

- Changing static-first/offline-first architecture.
- Adding a backend, hosted database, mandatory authentication, cloud profiles, or cloud synchronization.
- Changing hosting strategy or introducing recurring paid services.
- Performing destructive operations, deleting or replacing substantial user work, or migrating data.
- Changing approved product scope or removing major features.
- Publishing or deploying a release.
- Adding real medical content where the content workflow requires owner review.
- Taking actions that materially affect privacy, security, licensing, or cost.

A request to audit, research, design, or propose is not approval to implement.

## 4. Development workflow

For every task:

1. Confirm the task is on the approved roadmap or obtain approval to add it.
2. Inspect current code, documentation, dependencies, and related tests.
3. Identify prerequisites, risks, and reusable systems.
4. Write a concise implementation plan for non-trivial work.
5. Implement the smallest coherent change.
6. Run relevant tests, validation, and build checks.
7. Inspect the diff for regressions, scope creep, secrets, and accidental content changes.
8. Update documentation and project state.
9. Record decisions, blockers, and follow-up tasks.
10. Report exactly what was and was not verified.

Do not mark a task complete merely because code was written.

## 5. Medical and scientific integrity

- Use reliable, traceable sources; prefer primary literature, authoritative textbooks, official bodies, and current clinical guidelines as appropriate.
- Never fabricate citations, page numbers, guideline statements, curriculum requirements, statistics, or evidence.
- Record source edition/version, URL or identifier, publication date, access date, and applicability where relevant.
- Distinguish established facts, accepted models, hypotheses, uncertainty, and educational simplifications.
- Keep clinical recommendations jurisdiction-specific and date-aware.
- The owner checks AI-generated lessons, diagrams and models before they are published.
- Pages carry no review status; never claim on the site that content has been medically reviewed (DEC-2026-12-26-001).
- Do not reproduce copyrighted textbook chapters or proprietary exam questions.

## 6. International curriculum integrity

Keep the global medical knowledge base separate from curriculum mappings.

Do not treat curricula, accreditation standards, competency frameworks, and examination blueprints as interchangeable. Do not assume that USMLE, UK MLA/GMC, NMC, BMDC, IFOM, and WFME describe equivalent syllabi. Verify mappings against official, current sources and record their version and status.

## 7. Technical constraints

The approved direction is static-first, offline-first, and browser-local for personal learning data. GitHub Pages is the intended hosting target. The exact stack must be confirmed in the approved technical roadmap.

Do not introduce server-dependent runtime features or external services without approval. Design for mobile, tablet, desktop, accessibility, and mid-range Android performance.

Prefer reusable, understandable systems over premature abstraction. Avoid unnecessary dependencies and duplicated sources of truth.

## 8. Documentation and project memory

Keep these files accurate:

- `project/PROJECT_STATUS.md`
- `project/NEXT_TASK.md`
- `project/TASK_BOARD.md`
- `project/MASTER_ROADMAP.md`
- `project/APPROVAL_LOG.md`
- `project/KNOWN_ISSUES.md`
- `CHANGELOG.md` when implementation changes warrant an entry.

Update the relevant domain documentation whenever implementation changes its behavior or constraints.

Do not create contradictory duplicate instructions. Link to the authoritative document instead.

## 9. Completion report

Every substantial task report must include:

- Task and approved scope.
- Files created, modified, or deleted.
- Key decisions and rationale.
- Tests/commands actually run and their results.
- Manual checks performed.
- Known issues and unverified areas.
- Documentation and project-state updates.
- Next recommended task.
- Any owner decision required.

Be explicit about failures. Never claim a deployment, test, review, or validation succeeded unless verified.

## 10. Git discipline

- Keep `main` stable.
- Use focused branches and commits for substantial work.
- Avoid unrelated formatting or refactoring.
- Do not commit secrets, credentials, private medical data, or licensed assets without redistribution permission.
- Review the full diff before proposing a merge.
- Preserve user changes and inspect repository state before destructive Git operations.
