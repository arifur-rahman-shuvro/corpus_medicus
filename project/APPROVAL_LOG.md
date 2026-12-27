# Owner Approval Log

Record material owner decisions here. Include date, decision, scope, rationale, and affected documents. Do not invent approvals from conversational ambiguity.

## Approval record template

### DEC-YYYY-MM-DD-NNN — Short title

- **Date:**
- **Decision:** Approved / Rejected / Deferred
- **Scope:**
- **Rationale:**
- **Constraints:**
- **Affected files / roadmap phases:**
- **Follow-up actions:**

## Current recorded approvals

### DEC-2026-12-23-001 — Roadmap 1.0, architecture and recommended decisions

- **Date:** 2026-12-23
- **Decision:** Approved. Owner's words, in chat: "Everything approved, start building".
- **Scope:** G0: roadmap 1.0, proposed architecture and technology choices; open decisions D-02, D-03, D-04, D-06 (keep the current address for preview), D-07 and D-08 as recommended.
- **Constraints:** Follow phase order. Specifications (Phase 1) need their own approval (G1) before application code. D-05 (medical reviewer) has no default and stays open.
- **Affected:** Master roadmap, open decisions, Phase 1 onwards.
- **Follow-up actions:** Merge pull request #1; start Phase 1.

### DEC-2026-12-23-002 — Phase 1 specifications and standing approval

- **Date:** 2026-12-23
- **Decision:** Approved. Owner's words, in chat: "Everything approved, no permission or approval needed".
- **Scope:** G1 (Phase 1 specifications). Later roadmap gates G2 to G4, including merging and the preview deployment, proceed without a separate approval, with a report after each phase.
- **Constraints:** Phase order, tests and honest reporting still apply. This record is not read as covering changes to the fixed static-only architecture, paid services, destructive operations, marking medical content reviewed without a named reviewer, or topic plans not yet written (G5).
- **Follow-up actions:** Merge pull request #2; start Phase 2.


### DEC-2026-12-24-001 — Phase 4 preview passed; Phase 5 authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** G2 (Phase 4 learning engines, reviewed on the preview); start Phase 5.
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-24-002 — Phase 5 preview passed; Phase 6 authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 5 personal learning, reviewed on the preview; start Phase 6.
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-24-003 — Phase 6 preview passed; Phase 7 authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Gate G3, Phase 6 search and offline, reviewed on the preview; start Phase 7 with the Visual Atlas (plan, then build).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-24-004 — Visual Atlas passed; Science Lab authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7a Visual Atlas, reviewed on the preview; start the Science Lab (CM-702).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-24-005 — Science Lab passed; Clinical Lab authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7b Science Lab, reviewed on the preview; start the Clinical Lab (CM-703).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-24-006 — Clinical Lab passed; Knowledge Arena authorised

- **Date:** 2026-12-24
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7c Clinical Lab, reviewed on the preview; start the Knowledge Arena (CM-704).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-001 — Knowledge Arena passed; Knowledge Graph authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7d Knowledge Arena, reviewed on the preview; start the Knowledge Graph (CM-705).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-002 — Knowledge Graph passed; Visual Learning Studio authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7e Knowledge Graph, reviewed on the preview; start the Visual Learning Studio (CM-706).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-003 — Visual Learning Studio passed; CM-707 authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7f Visual Learning Studio, reviewed on the preview; start adaptive paths, Revision Center, curriculum selection and Home dashboard (CM-707).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-004 — CM-707 passed; Subject Library added and authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised", replying to a report that asked whether to build the Subject Library and said this reply would mean yes.
- **Scope:** Phase 7g reviewed on the preview; add the Subject Library to Phase 7 as CM-708 and build it.
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-005 — Subject Library passed; radiology viewer authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7h Subject Library, reviewed on the preview; build the radiology viewer and run the Phase 7 exit check.
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-006 — Radiology viewer passed; Phase 8 authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 7i reviewed on the preview, closing Phase 7; start Phase 8 (CM-801, CM-802 first).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-007 — Phase 8a passed; CM-803 authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 8a reviewed on the preview; start Phase 8b (CM-803).
- **Constraints:** As DEC-2026-12-23-002. No TalkBack or largest-font findings were reported either way.

### DEC-2026-12-25-008 — Phase 8b passed; CM-804 authorised

- **Date:** 2026-12-25
- **Decision:** Approved. Owner's words, in chat: "Checked. Passed, next task authorised".
- **Scope:** Phase 8b reviewed on the preview; start Phase 8c (CM-804).
- **Constraints:** As DEC-2026-12-23-002.

### DEC-2026-12-25-009 — Review rehearsal skipped for now

- **Date:** 2026-12-25
- **Decision:** CM-805 is deferred. Owner's words, in chat, after being asked for a medical reviewer: "Eta skip kor" (skip this), then "Start exactly from where you stopped".
- **Scope:** CM-805 moves to before the first topic is reviewed (Phase 10). Work continues with Phase 9 preparation.
- **Constraints:** Nothing is marked medically reviewed (D-05 stays open). This is not read as a decision to release.

### DEC-2026-12-26-001 — Review feature removed

- **Date:** 2026-12-26
- **Decision:** No review status and no reviewer. Owner's words, in chat: "Lesson \"not reviewed\" etao likhbi nah,, ei feature ta i full badde" (don't even write "not reviewed"; drop this whole feature). Earlier: the owner will check lessons and report.
- **Scope:** Status labels, the "reviewed" state, review records and the reviewer requirement are removed. CM-805 cancelled; D-05 closed. The "Needs update" warning stays, as it is for known errors.
- **Constraints:** The site never claims medical review. The general disclaimer on the About page stays. Claude advised that learners will not be able to tell that lessons are not medically reviewed.

### DEC-2026-12-26-002 — Audit improvement roadmap approved

- **Date:** 2026-12-26
- **Decision:** Build the improvement roadmap from the competitive and visual experience audit. Owner's words, in chat: "Now build it".
- **Scope:** Steps R1 to R6 (clean-up, design foundations, lesson page, first topic, daily study loop, visual learning). R7 and R8 wait for content that needs them.
- **Constraints:** The first topic still needs its own plan approved before production. No release decision. Static-only architecture unchanged.

### DEC-2026-12-26-003 — Visual redesign from the owner's resource list

- **Date:** 2026-12-26
- **Decision:** Improve the interface further using the owner's resource list, before the first lesson plan. The part of the list headed "Trivuz" refers to a separate app; the rest applies.
- **Choices made by Claude, open to change:** One self-hosted heading font under OFL-1.1 (ADR-007 amended; the list names Google Fonts). Lucide icons. Component ideas in the style of shadcn/ui written in plain CSS, so no Tailwind or component library was added. GSAP, React Bits and Fontshare left out because their licences are not on the allowed list.

### DEC-2026-12-26-004 — Name is Corpus Medicus

- **Date:** 2026-12-26
- **Decision:** Use the name "Corpus Medicus" everywhere (owner, in chat). Earlier entries were updated to match.
- **Kept unchanged:** the internal database name `corpus-medica.v1` and backup format id `corpus-medica-backup`, so saved data and old backups still load.

### DEC-2026-12-26-005 — Full product transformation

- **Date:** 2026-12-26
- **Decision:** The owner supplied a master build directive and a "think beyond the plan" addendum: audit, then continue through phases without approval for each step, keeping static-only, offline-first architecture and existing user data.
- **Unchanged:** A medical topic still needs its plan approved before production.

### DEC-2026-12-27-001 — Action potential lesson

- **Date:** 2026-12-27
- **Decision:** The owner approved the topic plan and asked for the build. Owner's words, in chat: "Approved, build now".
- **Choice made by Claude, open to change:** peer-reviewed articles replace OpenStax as the source.
