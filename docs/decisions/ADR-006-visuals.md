# ADR-006: Own SVG first; heavy libraries on demand

**Status:** Accepted · **Date:** 2026-12-23

## Context

Diagrams must be accessible, editable and light.

## Decision

SVG for diagrams; D3 modules for scales; Cytoscape.js for graphs; Three.js only on pages that need 3D (confirm in Phase 7); KaTeX at build time.

## Consequences

Every visual needs a text alternative; 3D needs a 2D fallback.
