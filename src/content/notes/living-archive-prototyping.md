---
title: "Prototyping an interactive knowledge space"
description: "How a standalone prototype established the interaction contracts for a non-linear, visual knowledge archive."
published: 2026-12-12
kind: build-log
tags: [prototyping, interaction-design, svg, javascript]
project: living-archive
---

## Prototype the experience before choosing the stack

The first design direction for gregtew.com was a personal portfolio built around editorial typography, Iowa landscapes and an evolving identity. The breakthrough was to stop treating the site as a set of independent pages and instead model it as three views of the same archive: Time, Thought and Connections. A standalone HTML/CSS/SVG/JavaScript prototype made it possible to test that idea before committing to a framework.

Time uses procedural annual rings and markers. Thought uses an engraved brain with illuminated circuits and sequential artistic pigment reveals. Connections uses a lightweight constellation map. Home introduces the metaphor with a page-spanning oak rather than a conventional hero photograph. The G2 monogram and reciprocal light/dark neutrals unify the views.

## The shared subject is the application state

The most important interaction requirement is continuity. Selecting a subject in Time should carry the selected subject into Thought or Connections. A visitor should be able to follow a related idea, inspect it, return to the original context and eventually open a full editorial story. Search must provide a direct route without requiring the visitor to learn the exhibits.

The prototype established four visitor intentions: Explore, Surf, Immerse and Find. Contextual previews can be nested three levels deep. Revisiting a topic focuses the existing preview and discards its descendants instead of building a redundant loop. Mobile shows one active preview while preserving the exploration trail. The full story view provides a reading surface separate from the graph.

These are interaction contracts, not details that a migration may discard. They provide concrete acceptance criteria for navigation, history, responsive composition, focus and state restoration.

## Motion as navigation feedback

Early transitions were faster and more abrupt. The approved v22 design uses approximately 940 ms for ordinary transitions and 1,080 ms for the oak-to-Time transition. Brass clock motion identifies Time, a blue lightbulb identifies Thought and an emerald branching network identifies Connections. The navigation remains spatially stable. Rapid navigation cancels earlier transitions and reduced-motion settings are respected.

These are restrained 2D effects, not completed 3D transformations. The objective is immediate feedback followed by an intentional visual journey, not an artificial loading delay. Asset preparation and the next view should complete within the animation window wherever possible.

## What the prototype established — and what it did not

Version 22 became the approved visual reference; v23 retained that experience while adding a formal content engine. The standalone delivery model was convenient for design review, but it bundled every exhibit, font and illustration into one document. Production architecture must preserve the tested interaction contracts while separating assets, rendering modules and content.

This is why a framework selection exercise came after the visual work. The prototype defined the experience to be measured. A framework was then evaluated against that experience, rather than letting its default routing or page structure determine the design.

---

*Part 1 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
