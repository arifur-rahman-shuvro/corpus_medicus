# Curriculum Registry

**Task:** CM-104 · **Status:** Proposed (G1)

## Framework types

`curriculum`, `competency-framework`, `accreditation-standard`, `licensing-exam`, `international-assessment`, `institutional`. A record has exactly one type.

## Record

id, name, type, authority, geography, version, language, sourceUrl, documentId?, publicationDate, effectiveFrom?, effectiveTo?, accessDate, status (`draft`, `in-review`, `verified`, `needs-update`, `superseded`), supersededBy?, reuseTerms.

## Planned entries

None is verified. Types are how each will be registered.

| Entry | Type | Before mapping |
|---|---|---|
| USMLE Step 1, Step 2 CK | licensing-exam | Current content outlines |
| US medical school programmes | institutional | Chosen school's published objectives |
| GMC outcomes for graduates | competency-framework | Current edition |
| UK MLA content map | licensing-exam | Version for the sitting date |
| PLAB | licensing-exam | The GMC says PLAB [meets MLA requirements](https://www.gmc-uk.org/education/medical-licensing-assessment/plab-and-the-mla); link it to the MLA content map |
| India NMC CBME | curriculum | Current official edition |
| India NEXT | licensing-exam | Official implementation status |
| Bangladesh MBBS | curriculum | Current BMDC/DGME edition |
| IFOM | international-assessment | Current NBME outlines |
| WFME standards | accreditation-standard | Never used for topic-level mapping |
| Custom | institutional | Owner or institution supplies the source |

## Adding a framework

Add data files only: registry record, outcomes, mappings. No code change.

## Reuse

Store identifiers, our own short paraphrases and links. Copy official wording only where the publisher's terms allow it, recorded in `reuseTerms`.
