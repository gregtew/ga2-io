---
title: "Building a Markdown-driven knowledge archive"
description: "From a JSON graph and experimental authoring GUI to a validated, Markdown-first content pipeline."
published: 2026-12-12
kind: build-log
tags: [content-architecture, markdown, data-modeling]
project: living-archive
---

## One source, multiple views

The Living Archive needs a stable representation of entries, chronological associations, intellectual domains and typed relationships. A single item can appear as a milestone in Time, a subject in Thought, a node in Connections and a readable editorial story. Maintaining each of these representations manually would invite inconsistency.

Version 23 formalized the Archive Engine around a versioned JSON schema. The initial fixture contains 41 entries, 60 relationships and seven domains. An experimental standalone Archive Studio demonstrated entry editing, relationship authoring, editorial states, validation and generated private previews. It proved that the model worked, but it did not establish a requirement for a production CMS.

## Why a GUI was not the answer

For a predominantly single-author site, a full administrative application adds authentication, authorization, persistence, backups and its own security and maintenance obligations. The model's complexity comes from structured metadata and relationship integrity, not from the need for a graphical editor.

Markdown and Git provide readable, portable narratives and a reviewable change history. Structured frontmatter carries the identifiers, year, domain, kind, publication state and related subjects. Build-time validation and projection produce the graph, search data and editorial routes. The content graph is derived, not manually maintained as a second source of truth.

The migrated v24 parser deliberately accepts a limited format: one JSON-compatible YAML value per key, followed by level-two headings and prose paragraphs. This was an interim dependency-independent implementation, not a general Markdown parser or MDsveX integration.

A representative entry looks like this (illustrative only; not a complete import file):

```markdown
---
id: "archive"
year: 2026
domain: "creativity"
kind: "Project"
publication: {"state":"draft","reviewedOn":null,"publishedOn":null}
relationships: [{"order":28,"target":"graph","type":"implements","state":"proposed"}]
---

## An archive rather than a portfolio

The same experience can be explored through its chronology,
its intellectual context or its relationships.
```

The real schema also requires title, order, summary, question, technical companion consistency, media and other metadata. The file name must equal its stable identifier. Relationship orders and entry orders must be unique. All relationship endpoints must resolve. An exact digest test confirmed that migration from v23 to v24 preserved the original content and ordering.

## Publication is a build-time security boundary

Editorial states are draft, review, approved, published and archived. Only explicitly published entries and approved relationships whose endpoints are both published belong in a public build. The public projection strips working editorial metadata. The current build refuses a draft-only archive rather than generating an apparently successful release.

The consolidated handoff also tested a synthetic public fixture with two published entries and a draft. Its seven routes and 218 internal references were valid, only one approved edge survived, and the draft sentinel was not found in 36 scanned output files. This is a focused regression check, not proof that every future media or information-flow path is secure. Public static assets must be curated separately, and noindex is not authentication.

## Separation of responsibility

The personal narrative is the canonical content of gregtew.com. Project-specific implementation and documentation can be linked as technical companions on ga2.io. The companion remains planned until a real, project-specific HTTPS URL exists. A technical resource need not be duplicated into the personal archive.

The result is a portable content architecture without a runtime database or dedicated CMS. Full Markdown rendering, media processing and stronger release checks remain future implementation work at this checkpoint.

---

*Part 2 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
