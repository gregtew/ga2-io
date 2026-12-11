---
title: ga2.io
description: This site. A static portfolio and lab notebook built to load fast, ship no trackers and score A+ on security headers.
status: active
started: 2026-12-11
stack: [Astro, TypeScript, Markdown, PHP, GitHub Actions]
repo: https://github.com/gregtew/ga2-io
featured: true
---

## The problem

I wanted one place for side projects, build logs and security write-ups that outlasts a README,
ranks in search, and costs nothing to keep running. It also had to be a site I'd be comfortable
pointing other security people at.

## The approach

- **Static output.** No server, database or plugins: the parts where most small-site breaches
  and slowdowns start. Content is Markdown in git.
- **Zero JavaScript.** No page runs a script. [Search](/search/) happens on the server: a small PHP script reads an index built from the Markdown and returns plain HTML.
- **Strict headers.** A Content-Security-Policy with no `unsafe-inline`, HSTS with preload, and
  the rest of the [Mozilla Observatory](https://developer.mozilla.org/en-US/observatory) checklist.
- **Checked on every change.** CI builds the site, runs axe-core against each page template, and
  holds Lighthouse to a performance budget.
- **Portable.** Relative links and plain Markdown, so the whole site could move to another domain
  with 301 redirects in an afternoon.

## What went wrong

_To be written as the build log grows._
