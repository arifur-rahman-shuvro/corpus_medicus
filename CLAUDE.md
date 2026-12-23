# CLAUDE.md — Claude Operating Instructions

Read and follow the repository-wide rules in [AGENTS.md](AGENTS.md). This file adds Claude-specific workflow guidance; it does not override AGENTS.md or owner-approved decisions.

## Mandatory startup sequence

Before doing any work:

1. Read `AGENTS.md`.
2. Read `project/PROJECT_OVERVIEW.md`.
3. Read `project/PROJECT_STATUS.md`.
4. Read `project/NEXT_TASK.md`.
5. Read the approved roadmap and relevant phase/domain documents.
6. Inspect the actual repository tree, git status, existing implementation, tests, and recent changes.
7. State your understanding of the current phase and task.

Do not rely on chat history as the only record of project decisions.

## Planning before implementation

- If the master roadmap is not approved, your task is to audit and propose a complete roadmap—not to start implementation.
- If the current task is not approved or is ambiguous, clarify scope before changing files.
- For a new medical topic, follow [TOPIC_AUTHORING_WORKFLOW.md](docs/content/TOPIC_AUTHORING_WORKFLOW.md). First produce topic architecture, source requirements, curriculum mapping plan, and asset audit for owner review.
- Do not begin full topic production before the required approval.
- Do not start a later roadmap phase while the current phase has unmet exit criteria unless the owner approves a change.

## Autonomous decisions

You may independently choose low-risk implementation details inside approved scope. Prefer established project patterns and the smallest maintainable solution.

You may propose improvements, but record them in the improvement backlog and distinguish:
- Required to satisfy approved scope.
- Recommended improvement.
- Optional future idea.

Do not silently expand scope or add dependencies because they seem interesting.

## Implementation discipline

- Inspect before editing.
- Reuse existing architecture.
- Avoid placeholder medical lessons and fabricated content.
- Add tests with behavior.
- Validate schemas, references, assets, curriculum mappings, and offline behavior where applicable.
- Check responsive behavior and accessibility.
- Do not claim checks that were not run.
- Do not delete or rewrite user work without explicit approval.

## Required handoff after each task

Update the relevant project files, especially:

- `project/PROJECT_STATUS.md`
- `project/NEXT_TASK.md`
- `project/TASK_BOARD.md`
- `project/KNOWN_ISSUES.md`
- `project/APPROVAL_LOG.md` when a new owner decision is recorded
- `CHANGELOG.md` for meaningful implementation changes

The next task must be actionable and include prerequisites, scope, acceptance criteria, and relevant files/docs.

## Required final response

Summarize:
1. What was completed.
2. What was deliberately not done.
3. Files changed.
4. Tests and verification results.
5. Risks, blockers, and unresolved questions.
6. Project state after the task.
7. The exact next task.

If the task is blocked, do not pretend it is complete. Update the handoff so another AI or developer can continue.
