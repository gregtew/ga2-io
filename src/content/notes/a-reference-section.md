---
title: A reference section for cheat sheets
description: How ga2.io got a Reference section of evergreen primers and deep dives, linked to each other from front matter at build time.
published: 2026-12-20
kind: build-log
tags: [content-architecture, astro, webdev, email]
project: ga2-io
---

Notes on this site record what I did and when. I also wanted somewhere for the things I keep
looking up: how email gets delivered, what a DMARC record means, where security fits in a
development lifecycle. Those pages don't belong to a date. I revise them in place, and they work
best when a short primer leads to a deeper page. So ga2.io now has a [Reference](/reference/)
section, starting with [Email](/reference/email/) and [Email security](/reference/email/security/).

## Naming it

I weighed "Knowledge base" against "Reference". A knowledge base usually means a product's
support center, full of troubleshooting articles, and it's a long label for the navigation.
"Reference" says what the pages are for: looking things up.

## Topics at two depths

Reference is its own content collection, separate from notes, and the folder layout carries the
structure. `reference/email.md` is a topic's primer, and `reference/email/security.md` is a deep
dive under it, at `/reference/email/security/`. The URL shows the relationship, and the build fails
if a deep dive has no primer above it.

Each page lists in its front matter what it builds on, what's related, a TL;DR, its key terms and
the date I last reviewed it. The page template turns those into a breadcrumb, a "Start here" link,
a "Go deeper" list and a "Related" list. It's all done at build time, so the site still ships no
JavaScript. A primer finds its deep dives on its own: any page in its folder, or any page that
says it builds on it.

## AI in two directions

How AI changes each area is one of the things I most want to track. Rather than pick one home for
it, [AI](/reference/ai/) is a topic of its own, and every other page ends with a short "How AI
changes this" section that links there. SDLC, AppSec and AI start as short first drafts that I'll
fill in.

## Kept to this site

Other repositories send notes and project pages here through sync PRs. Reference material only
comes from work on ga2.io itself, so the sync workflow can't write to it, and a new CI job fails
any `ga2-sync/` PR that touches files outside notes, projects and security.

## What went wrong

The accessibility check failed on the first build. The DNS records in code blocks are wider than
the page, so the blocks scrolled sideways, and axe flags a scrolling region that a keyboard can't
reach. The usual fix is a `tabindex` on the `<pre>`, which Markdown can't add without a plugin I
can't run under Astro 7's default processor. Wrapping long lines in reference pages fixed it, and
the records still copy cleanly.
