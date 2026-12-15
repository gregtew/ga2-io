---
title: Living Archive
description: The upcoming gregtew.com, a personal knowledge site explored through Time, Thought and Connections. In development, not launched yet.
status: active
started: 2026-12-10
stack: [SvelteKit, Svelte 5, TypeScript, Vite, Markdown, SVG, OffscreenCanvas]
---

The Living Archive is a personal knowledge website that uses time, thought and relationships as alternative ways of exploring the same material. It started as a portfolio concept and will become the new gregtew.com, which hasn't launched yet. The technical challenge became much more interesting than building a collection of pages: how could a site deliver a coherent, visually rich exploration experience while remaining fast, accessible and straightforward to maintain?

## The project in phases

| Phase | Engineering outcome |
| --- | --- |
| 1. Identity and concept | A non-linear knowledge experience replaced the original portfolio hierarchy. |
| 2. Interactive prototypes (v2–v22) | Shared graph, engraved exhibits, responsive views, contextual exploration and cinematic transitions; v22 approved. |
| 3. Archive Engine (v23) | Versioned data model, validation, publication states and an authoring experiment. |
| 4. Framework selection | Four static production candidates measured on the same workloads; SvelteKit selected for migration. |
| 5. Performance and content (v24) | Markdown-first source, bounded graph rendering and off-main-thread pigment processing. |
| 6. Compilation and routing (v24.1) | Corrected canonical route handling; reproducible offline build. |
| 7. Codex handoff | Consolidated repository-ready workspace, architecture records and acceptance backlog. |

## The architecture at the handoff

The selected architecture is SvelteKit with Svelte 5, a static adapter and a Markdown-first content pipeline. A typed knowledge graph is generated at build time; graphics code remains independent of the framework where practical. The implementation at v24.1 still uses a compatibility layer to preserve the proven prototype behavior. A complete native component migration is not yet established.

The 41 sample entries, 60 relationships and seven intellectual domains form a private test fixture rather than a public corpus. A public build must exclude unpublished material before it generates routes, search data or relationships. A preview is deliberately separate from public output.

## The technical series

1. [Prototyping an interactive knowledge space](/notes/living-archive-prototyping/)
2. [Building a Markdown-driven knowledge archive](/notes/living-archive-markdown-engine/)
3. [Choosing the engine for the Living Archive](/notes/living-archive-choosing-the-engine/)
4. [Optimizing the graphics without redesigning the experience](/notes/living-archive-graphics-optimization/)
5. [Migrating an approved prototype to SvelteKit](/notes/living-archive-sveltekit-migration/)
6. [Reproducible builds in a restricted environment](/notes/living-archive-reproducible-builds/)

The creative case studies belong on Magic Beard Creative, and the personal meaning of the archive belongs on gregtew.com. This series focuses on the engineering decisions that allow those ideas to work.

## Status at the end of this phase

The v24.1 preview compiled and generated all 46 expected pages. Ten unit tests passed, and 1,544 internal resource references were checked. Compiled browser acceptance was still blocked by the original execution environment's browser policy. The project has since moved into Codex for continued implementation and verification. It hasn't launched yet. When it does, it will be at gregtew.com, and I'll add the link here.
