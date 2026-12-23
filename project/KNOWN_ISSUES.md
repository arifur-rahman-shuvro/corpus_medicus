# Known Issues and Open Risks

Likelihood and impact: H, M, L.

| ID | Issue / Risk | L | I | Mitigation | Status | Owner decision |
|---|---|:-:|:-:|---|---|---|
| R-001 | Stack not yet approved | M | H | [Comparison](../docs/architecture/TECHNOLOGY_DECISIONS.md) and trial | Open | Yes (D-01) |
| R-002 | Curriculum versions change; process undefined | H | H | Versioned mappings, review dates (CM-104) | Open | No |
| R-003 | Asset licensing and scientific validation have no workflow | M | H | CM-105, CM-109 | Open | No |
| R-004 | Browsers can evict data; behaviour untested on phones | M | H | Persistence request, export, Phase 6 tests | Open | No |
| R-005 | Scope is very large | H | H | Phase gates, milestones, topics in parts | Open | No |
| R-006 | Wrong medical content or AI-generated visuals | M | H | Sources, editable diagrams, human review, honest status | Open | No |
| R-007 | No medical reviewer named | H | H | Topics stay `in-review` | Open | Yes (D-05) |
| R-008 | Specifications exist only outside the repository | M | M | Traceability summary | Mitigated | Yes (D-07) |
| R-009 | Copyrighted material committed to the public repository | M | H | Sources never committed; review each diff | Open | No |
| R-010 | 3D and imaging exceed phone or hosting limits | M | M | Budgets, on-demand loading, fallbacks | Open | No |
| R-011 | Offline plugin and search order incompatibility | H | M | Post-build Workbox step (confirmed in trial) | Mitigated | No |
| R-012 | Dependency advisories (6 in trial, build tooling) | M | L | Audit in CI; recheck in Phase 2 | Open | No |
| R-013 | Very new major versions (Astro 7, Vite 8, Vitest 5) | M | M | Pin versions, update by pull request | Open | No |
| R-014 | Shared `github.io` origin; data lost on domain change | M | H | Name prefixes, export, choose domain early | Open | Yes (D-06) |

## Issue template

- **ID:**
- **Description:**
- **Evidence:**
- **Impact:**
- **Likelihood:**
- **Mitigation:**
- **Status:** Open / Investigating / Mitigated / Accepted / Closed
- **Owner decision required:** Yes / No
