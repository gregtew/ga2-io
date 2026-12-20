---
title: Checking SEO, performance and accessibility on every build
description: A dependency-free SEO and link check, Lighthouse at 100 for accessibility and SEO, and the same rules written down for AI agents.
published: 2026-12-20
kind: build-log
tags: [webdev, seo, performance, accessibility, testing, ai-assisted-development]
project: ga2-io
---

ga2.io already had two quality gates. axe-core ran on every built page in both themes, and
Lighthouse held a performance budget on five pages. Nothing checked SEO at all, and the Lighthouse
run used the `perf` preset, which skips every category except performance.

## What I added

- **`scripts/seo.mjs`**, a check that reads `dist/` with no browser and no new dependency. For every
  page it wants one title and one description (50 to 160 characters), a canonical URL on
  `https://ga2.io` with a trailing slash, the Open Graph tags, JSON-LD that parses, and `width` and
  `height` on every image. Across the site, titles and descriptions must be unique, the sitemap must
  list exactly the indexable pages that are their own canonical, and every internal link and
  `#fragment` must resolve. It runs in about a second.
- **Lighthouse** now scores all four categories on seven pages: performance 95 or more, and 100 in
  accessibility, best practices and SEO.
- **axe-core** also runs its `best-practice` rules, not just the WCAG ones.
- **Sitemap `lastmod`** from each entry's `updated` or `published` date, and notes with an
  external `canonical` drop out of the sitemap.
- **`article:published_time`**, `article:modified_time` and the Open Graph image size on articles.

## What the new checks found

Four real problems, all on pages that had been passing CI for days:

- The ga2.io project page had the same `<title>` as the home page, "ga2.io", because the layout
  leaves the suffix off a title that matches the site name. It now reads "ga2.io project".
- The 404 page declared a canonical of `https://ga2.io/404/`, a URL that doesn't exist. A noindex
  page without its own canonical now gets none.
- The Notes and Projects index pages jumped from the `h1` straight to `h3`. WCAG doesn't strictly
  forbid that, so the WCAG-only axe run never flagged it, but Lighthouse and axe's best-practice
  rules both do. The list components now take a heading `level`.
- The Accessibility page's description was 38 characters, too short to say anything in a search
  result.

## Rules before checks

The checks catch mistakes, but a failed CI run still costs a round trip. AI agents do much of the
work in this repository, so the same rules live where an agent reads them: `AGENTS.md` lists them, and a new `site-quality` skill is the checklist for any change to a page, layout,
component, style or entry, with a table that maps each failure message to its fix. The
`write-entry` skill points at it too.
