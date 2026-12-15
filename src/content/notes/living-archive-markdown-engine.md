---
title: "Building a Markdown-driven knowledge archive"
description: "From a JSON graph and experimental authoring GUI to a validated, Markdown-first content pipeline."
published: 2026-12-12
kind: build-log
tags: [content-architecture, markdown, data-modeling]
project: living-archive
updated: 2026-12-14
---

## One source, multiple views

The Living Archive needs a stable representation of entries, chronological associations, intellectual domains and typed relationships. A single item can appear as a milestone in Time, a subject in Thought, a node in Connections and a readable editorial story. Maintaining each of those by hand would invite inconsistency.

In version 23 I formalized the Archive Engine around a versioned JSON schema. The initial fixture has 41 entries, 60 relationships and seven domains. I also built an experimental standalone Archive Studio for entry editing, relationship authoring, editorial states, validation and generated private previews. It proved the model worked, but it didn't show that I needed a production CMS.

## Why a GUI was not the answer

I'm almost the only author on this site. A full administrative application would add authentication, authorization, persistence, backups and its own security and maintenance obligations. The model's complexity comes from structured metadata and relationship integrity, not from any need for a graphical editor.

Markdown and Git give me readable, portable narratives and a reviewable change history. Structured frontmatter carries the identifiers, year, domain, kind, publication state and related subjects. Build-time validation and projection produce the graph, search data and editorial routes. The content graph is derived, so it never becomes a second source of truth to maintain by hand.

The migrated v24 parser deliberately accepts a limited format: one JSON-compatible YAML value per key, followed by level-two headings and prose paragraphs. I wrote it as an interim implementation with no dependencies. It isn't a general Markdown parser or an MDsveX integration.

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

The real schema also requires title, order, summary, question, technical companion consistency, media and other metadata. The file name must equal its stable identifier. Relationship orders and entry orders must be unique. Every relationship endpoint must resolve. An exact digest test confirmed that the move from v23 to v24 kept the original content and ordering.

## Publication is a build-time security boundary

Editorial states are draft, review, approved, published and archived. Only explicitly published entries, and approved relationships whose endpoints are both published, belong in a public build. The public projection strips working editorial metadata. Right now the build refuses a draft-only archive rather than producing a release that only looks successful.

In the consolidated handoff I also tested a synthetic public fixture with two published entries and a draft. Its seven routes and 218 internal references were valid, only one approved edge survived, and the draft sentinel didn't appear in any of the 36 scanned output files. That's a focused regression check, not proof that every future media or information-flow path is secure. Public static assets have to be curated separately, and noindex is not authentication.

## Separation of responsibility

My personal narrative is the canonical content of gregtew.com. Project-specific implementation and documentation can be linked as technical companions here on ga2.io. A companion stays planned until a real, project-specific HTTPS URL exists. I don't need to duplicate a technical resource into the personal archive.

What I ended up with is a portable content architecture without a runtime database or dedicated CMS. Full Markdown rendering, media processing and stronger release checks were still to do at this checkpoint.

---

*Part 2 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
