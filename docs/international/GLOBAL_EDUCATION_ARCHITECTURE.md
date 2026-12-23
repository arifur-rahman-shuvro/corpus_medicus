# Global Medical Education Architecture

Related: [registry](CURRICULUM_REGISTRY.md), [mapping](CURRICULUM_MAPPING_SYSTEM.md), [examinations](EXAMINATION_FRAMEWORKS.md), [clinical regions](CLINICAL_REGIONALIZATION.md), [terminology](TERMINOLOGY_STANDARDS.md), [updates](CURRICULUM_UPDATE_POLICY.md).

## Purpose

Support learners from different countries, institutions, and examination pathways without turning the platform into a collection of duplicated national textbooks.

## Core model

**Global Medical Knowledge Base → Curriculum and competency mappings → Learner-selected pathway**

The global knowledge base stores reusable medical concepts and learning resources. Curriculum-specific mappings describe how a framework relates to those concepts.

## Keep framework types distinct

The registry must classify each framework accurately:

- National or institutional medical curriculum.
- Competency or learning-outcome framework.
- Accreditation or quality standard.
- Licensing or qualifying examination.
- International assessment.

Examples such as USMLE, UK MLA/GMC, NMC India, BMDC Bangladesh, IFOM, and WFME must not be treated as equivalent types. Verify each framework's current purpose and official source before creating mappings.

## Required mapping metadata

Each mapping should be versioned and include:

- Stable framework ID and framework type.
- Jurisdiction and issuing authority.
- Official source URL and document identifier.
- Version, publication date, effective date, and access date.
- Learning outcome or competency identifier.
- Linked global concept/topic IDs.
- Expected depth or level, when supported by source evidence.
- Assessment relevance, only when supported.
- Mapping rationale.
- Verification status and reviewer.
- Superseded-by or review-due metadata.

## Learner experience

A learner may select a country, institution, curriculum, study level, or examination pathway where supported. The selection can influence topic ordering, objectives, emphasis, and assessment recommendations.

The learner must still be able to explore the broader global knowledge base. Curriculum filters must not imply that omitted concepts are medically unimportant.

## Clinical regionalization

Clinical recommendations must be scoped by jurisdiction, source, publication/update date, and population where relevant. Drug approvals, availability, screening, vaccination, epidemiology, and care pathways may differ.

## Versioning and updates

Never silently overwrite an old curriculum mapping. Preserve its source/version history, mark it superseded or outdated, and identify affected learning pathways.

## Verification policy

A mapping is not verified merely because an AI model generated it or because a topic appears in a third-party study guide. Prefer official issuing-body documentation. If evidence is incomplete, label the mapping provisional or unverified.

## Initial implementation boundary

The initial platform foundation should support this architecture through schemas, registries, IDs, and mapping contracts. Country-specific mapping coverage can be populated progressively after the foundation is approved.
