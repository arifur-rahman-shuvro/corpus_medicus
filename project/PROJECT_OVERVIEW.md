# Corpus Medica — Project Overview

## Product identity

Corpus Medica is a global, curriculum-adaptive medical learning ecosystem for medical students and other appropriate biomedical learners.

It is not merely:
- A notes repository.
- A digital textbook.
- A question bank.
- A collection of medical images.
- A generic learning management system.

It combines structured medical knowledge, visual explanation, interactive experimentation, clinical reasoning, assessment, concept relationships, and personalized revision.

## Core promise

**Visualize everything. Understand everything. Connect everything.**

These are product ambitions, not a requirement to force every topic into every media format. Use visuals and interactions when they improve learning and are scientifically defensible.

## Primary audiences

- Medical students worldwide.
- Learners following national, institutional, or examination-specific pathways.
- Appropriate healthcare and biomedical science learners as a secondary audience.

The platform must not assume one country, language, university, or examination pathway is universal.

## Learning environments

The intended product includes:

1. Home / Learning Command Center.
2. Medical Subject Library.
3. Visual Atlas.
4. Science Lab.
5. Clinical Lab.
6. Knowledge Arena.
7. Knowledge Graph.
8. Revision Center.
9. Personal Learning Space.

Cross-cutting capabilities include universal search, topic experience templates, curriculum mapping, learning analytics computed locally, asset management, offline access, and adaptive learning.

## Global knowledge and curriculum model

Maintain one reusable global medical knowledge base. Keep national, institutional, competency, accreditation, and examination mappings as separately versioned data connected to that knowledge base.

A learner may select a supported pathway, but must remain able to explore the broader knowledge base. Curriculum adaptation must not hide important medical context or falsely imply that all jurisdictions teach or assess concepts identically.

## Architecture constraints

The current approved direction is:

- Static-first application and build-time content.
- GitHub Pages as intended hosting.
- Installable Progressive Web App.
- Offline-first behavior for supported and cached/downloaded resources.
- Personal learning data stored locally in the browser/device.
- No backend or server database.
- No mandatory account or authentication.
- No cloud profile or cloud synchronization.
- No server-side AI or server-dependent recommendation engine.

These constraints are fixed unless the owner explicitly approves a change. The implementation stack and detailed architecture remain subject to technical evaluation and roadmap approval.

## Personal data and privacy

Notes, bookmarks, progress, assessment history, revision state, and preferences should remain on the user's device. Provide transparent export/import and storage-management capabilities. Explain browser storage limitations; never promise unlimited or permanent local storage.

## Quality principles

- Scientific accuracy and traceable provenance.
- Clear distinction between verified and unverified content.
- Curriculum mapping based on official, versioned evidence.
- Clinical recommendations scoped to jurisdiction and date.
- Accessible, responsive, performant experiences.
- Graceful offline and low-capability-device behavior.
- Maintainable architecture and documentation.
- No fabricated references, statistics, or medical visuals.

## Product boundaries

Do not publish real medical topic content during the initial platform foundation phase. Do not create fake placeholder lessons to make the interface look populated. Synthetic fixtures may be used in tests and must be clearly isolated from production content.

## Expansion model

The platform foundation is built first. Thereafter, the owner requests one topic at a time. Each topic follows a repeatable workflow: resource collection, research, architecture proposal, curriculum mapping, asset audit, content production, scientific review, integration, and validation.
