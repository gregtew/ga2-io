---
title: "Prototyping an interactive knowledge space"
description: "How a standalone prototype established the interaction contracts for a non-linear, visual knowledge archive."
published: 2026-12-12
kind: build-log
tags: [prototyping, interaction-design, svg, javascript]
project: living-archive
updated: 2026-12-14
---

## Prototype the experience before choosing the stack

My first design direction for gregtew.com was a personal portfolio built around editorial typography, Iowa landscapes and an evolving identity. The breakthrough came when I stopped treating the site as a set of independent pages and modeled it instead as three views of the same archive: Time, Thought and Connections. I built a standalone HTML/CSS/SVG/JavaScript prototype so I could test that idea before committing to a framework.

Time uses procedural annual rings and markers. Thought uses an engraved brain with illuminated circuits and sequential artistic pigment reveals. Connections uses a lightweight constellation map. Home introduces the metaphor with a page-spanning oak rather than a conventional hero photograph. The G2 monogram and reciprocal light/dark neutrals tie the views together.

## The shared subject is the application state

The interaction requirement I care about most is continuity. If I select a subject in Time, it should carry over into Thought or Connections. A visitor should be able to follow a related idea, inspect it, return to where they started and eventually open a full editorial story. Search has to give a direct route, so nobody needs to learn the exhibits first.

The prototype settled on four visitor intentions: Explore, Surf, Immerse and Find. Contextual previews nest up to three levels deep. Revisiting a topic focuses the existing preview and discards its descendants instead of building a redundant loop. Mobile shows one active preview while keeping the exploration trail. The full story view gives a reading surface separate from the graph.

I treat these as interaction contracts, not details a migration is allowed to drop. They give me concrete acceptance criteria for navigation, history, responsive composition, focus and state restoration.

## Motion as navigation feedback

My early transitions were faster and more abrupt. The approved v22 design uses about 940 ms for ordinary transitions and 1,080 ms for the oak-to-Time transition. Brass clock motion identifies Time, a blue lightbulb identifies Thought and an emerald branching network identifies Connections. The navigation stays spatially stable. Rapid navigation cancels earlier transitions, and reduced-motion settings are respected.

These are restrained 2D effects, not finished 3D transformations. What I want is immediate feedback followed by an intentional visual journey, not an artificial loading delay. Wherever possible, asset preparation and the next view should finish inside the animation window.

## What the prototype established, and what it did not

Version 22 became my approved visual reference, and v23 kept that experience while adding a formal content engine. Delivering everything as one standalone file was convenient for design review, but it bundled every exhibit, font and illustration into a single document. The production architecture has to keep the tested interaction contracts while separating assets, rendering modules and content.

That's why I chose a framework only after the visual work. The prototype defined the experience to measure. Then I evaluated frameworks against that experience, instead of letting one's default routing or page structure decide the design.

---

*Part 1 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
