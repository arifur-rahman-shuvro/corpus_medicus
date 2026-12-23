# Requirements Traceability

Summarises the owner-supplied specifications so work can continue without them. Where this summary and an owner original differ, the original wins.

Sources: **MP** Master Build Plan v2.0 · **BP** Full Product Build Plan v1.0 · **IC** International Curriculum Requirements · **TP** Universal Topic Prompt · **RD** Approved Resource Directory v1.0.

| ID | Requirement | Source | Phase | Specified in |
|---|---|---|---|---|
| Q01 | Static only, GitHub Pages, no backend, accounts or cloud sync | MP 2, BP 6.1 | all | [ADR-001-static-offline-first](../decisions/ADR-001-static-offline-first.md) |
| Q02 | Installable, offline-first, selective downloads, storage controls | MP 24, BP 12 | 6 | [OFFLINE_AND_SEARCH](../architecture/OFFLINE_AND_SEARCH.md) |
| Q03 | Home, Subject Library, Atlas, Science Lab, Clinical Lab, Arena, Graph, Revision, Personal Space | MP 3–12 | 2, 7 | [PRODUCT_REQUIREMENTS](../product/PRODUCT_REQUIREMENTS.md) |
| Q04 | Subject taxonomy (preclinical, paraclinical, clinical), expandable | MP 5 | 3 | [CONTENT_MODEL](../content/CONTENT_MODEL.md) |
| Q05 | Flexible, subject-aware topic sections | MP 15 | 4 | [CONTENT_MODEL](../content/CONTENT_MODEL.md) |
| Q06 | 14 question formats, custom tests, detailed feedback | MP 9 | 4, 7 | [ASSESSMENT_ENGINE](../architecture/ASSESSMENT_ENGINE.md) |
| Q07 | Simulations with equations, assumptions, ranges, limits | MP 7, BP 10.4 | 4, 7 | [SIMULATION_ENGINE](../architecture/SIMULATION_ENGINE.md) |
| Q08 | Typed, explained knowledge relationships | MP 10 | 3, 7 | [KNOWLEDGE_GRAPH](../architecture/KNOWLEDGE_GRAPH.md) |
| Q09 | Concept mastery from several signals; configurable spaced repetition | MP 11 | 5 | [ASSESSMENT_ENGINE](../architecture/ASSESSMENT_ENGINE.md) |
| Q10 | Local notes, bookmarks, highlights, journal, export and import | MP 12 | 5 | [LOCAL_DATA](../architecture/LOCAL_DATA.md) |
| Q11 | Static search with fuzzy matching and filters | MP 13 | 6 | [OFFLINE_AND_SEARCH](../architecture/OFFLINE_AND_SEARCH.md) |
| Q12 | Visual Learning Studio | MP 14 | 7 | [DESIGN_SYSTEM](../design/DESIGN_SYSTEM.md) |
| Q13 | Explainable local adaptive learning | MP 18–19 | 7 | [ASSESSMENT_ENGINE](../architecture/ASSESSMENT_ENGINE.md) |
| Q14 | Asset audit, priority, metadata, lifecycle, validation, prompts | MP 17, TP 4 | 1, 3, 10 | [ASSET_WORKFLOW](../assets/ASSET_WORKFLOW.md), [CONTENT_MODEL](../content/CONTENT_MODEL.md) |
| Q15 | One global knowledge base; curriculum mappings separate and versioned | IC 1–3 | 3 | [CURRICULUM_MAPPING_SYSTEM](../international/CURRICULUM_MAPPING_SYSTEM.md) |
| Q16 | Learner selects country, system, institution, exam, level; nothing hidden | IC 4 | 7 | [CURRICULUM_MAPPING_SYSTEM](../international/CURRICULUM_MAPPING_SYSTEM.md) |
| Q17 | USMLE, UK MLA/GMC, PLAB, NMC and NEXT, BMDC, IFOM, WFME, custom; types kept distinct | IC 2, 5 | 3, 10 | [CURRICULUM_REGISTRY](../international/CURRICULUM_REGISTRY.md), [EXAMINATION_FRAMEWORKS](../international/EXAMINATION_FRAMEWORKS.md) |
| Q18 | Regional clinical guidance with jurisdiction and date | IC 6 | 3, 10 | [CLINICAL_REGIONALIZATION](../international/CLINICAL_REGIONALIZATION.md) |
| Q19 | Terminology, SI units, generic drug names, localisation readiness | IC 7, 10 | 1, 3 | [TERMINOLOGY_STANDARDS](../international/TERMINOLOGY_STANDARDS.md) |
| Q20 | Seven international documents | IC 11 | 1 | [GLOBAL_EDUCATION_ARCHITECTURE](../international/GLOBAL_EDUCATION_ARCHITECTURE.md), [CURRICULUM_UPDATE_POLICY](../international/CURRICULUM_UPDATE_POLICY.md) |
| Q21 | Topic workflow with owner approval; resources requested first | MP 16, TP | 10 | [TOPIC_AUTHORING_WORKFLOW](../content/TOPIC_AUTHORING_WORKFLOW.md) |
| Q22 | No invented references; no copied textbooks or exam questions; honest status | MP 16, TP 9 | all | [SCIENTIFIC_REVIEW_POLICY](../content/SCIENTIFIC_REVIEW_POLICY.md), [CLINICAL_CASE_STANDARDS](../content/CLINICAL_CASE_STANDARDS.md) |
| Q23 | Accessibility, mid-range Android performance, light and dark themes | MP 25–27 | 2, 8 | [DESIGN_SYSTEM](../design/DESIGN_SYSTEM.md) |
| Q24 | Unit, integration, schema, end-to-end, visual, performance, accessibility, scientific testing | MP 28 | 2–8 | [TESTING_AND_RELEASE](../testing/TESTING_AND_RELEASE.md) |
| Q25 | Licence notices, per-asset records, audit before release | RD | 1, 8 | [ASSET_WORKFLOW](../assets/ASSET_WORKFLOW.md), [THIRD_PARTY_NOTICES](../../THIRD_PARTY_NOTICES.md) |
| Q26 | No medical lessons or placeholders in the foundation | MP 31 | 2–6 | [CONTENT_MODEL](../content/CONTENT_MODEL.md) |
| Q27 | Three validation topics | MP 32 | 10 | [MASTER_ROADMAP](../../project/MASTER_ROADMAP.md) |
| Q28 | Documentation is the source of truth; roadmap status maintained | MP 29 | all | [AGENTS](../../AGENTS.md) |
