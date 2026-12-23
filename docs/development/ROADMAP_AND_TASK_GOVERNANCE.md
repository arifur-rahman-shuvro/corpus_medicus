# Roadmap and Task Governance

## Three planning levels

1. **Master roadmap:** product-wide phases, milestones, dependencies, and release gates.
2. **Phase plan:** deliverables, task breakdown, technical approach, risks, test plan, and exit criteria for one phase.
3. **Task specification:** one actionable unit of work with prerequisites, scope, acceptance criteria, affected files, and verification.

## Task readiness

A task is Ready only when:
- It belongs to an approved phase.
- Its scope is clear.
- Prerequisites are satisfied.
- Required owner decisions are recorded.
- Acceptance criteria are testable.

## Task lifecycle

Backlog → Planned → Ready → In Progress → In Review → Completed.

Use Blocked, Awaiting Approval, Deferred, or Cancelled where appropriate. Record reasons and next actions.

## Completion rule

A task is Completed only when:
- Its acceptance criteria are met.
- Relevant tests and validation have actually run.
- Failures and limitations are disclosed.
- Documentation and project state are updated.
- The diff has been reviewed.

## Handover rule

At the end of each substantial task, update:
- `project/PROJECT_STATUS.md`
- `project/NEXT_TASK.md`
- `project/TASK_BOARD.md`
- `project/KNOWN_ISSUES.md`
- Relevant roadmap and domain docs.
- `CHANGELOG.md` when appropriate.

The next task must be specific enough that another AI or developer can continue without access to the previous conversation.

## Approval rule

Only the project owner can approve material scope or architecture changes, destructive actions, paid services, and deployment. Record approvals in `project/APPROVAL_LOG.md` and relevant ADRs.
