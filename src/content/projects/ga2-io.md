---
title: ga2.io
description: This site. A static portfolio and lab notebook built to load fast, ship no trackers and score A+ on security headers.
status: active
started: 2026-12-11
stack: [Astro, TypeScript, Markdown, PHP, GitHub Actions]
repo: https://github.com/gregtew/ga2-io
featured: true
updated: 2027-01-01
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
- **Released in bundles.** Finished work collects on a `release` branch, and merging that branch
  into `main` ships it all at once.
- **Portable.** Relative links and plain Markdown, so the whole site could move to another domain
  with 301 redirects in an afternoon.
- **Self-documenting.** My other projects write their own entries here and send them as pull
  requests. How that works is in [Logging work from every repository](/notes/logging-work-from-every-repo/).
- **Reference pages.** Alongside the dated notes, a [Reference](/reference/) section holds
  cheat sheets I revise in place: a primer per topic with deeper pages under it, linked to each
  other at build time.

## What went wrong

- **One script shaped the whole security policy.** The first build used Pagefind for search, and
  that single script needed `script-src 'self'`, `connect-src` and `'wasm-unsafe-eval'`. I took it
  out and moved search to a small PHP script on the server. The full story is in
  [Going JavaScript-free](/notes/going-javascript-free/).
- **Search was a blank page on Windows.** A fresh PHP install from winget has no `mbstring`, so
  every `mb_*` call failed. Search now falls back to PCRE when `mbstring` is missing, and CI runs it
  under `php -n` so that setup stays tested.
- **The strict CSP kept catching inline styles.** Shiki's syntax highlighting writes `style`
  attributes, so I switched to Prism. Markdown tables with column alignment do the same, so tables
  here use plain separators.
- **Lighthouse failed CI on a page with no JavaScript.** Single runs on GitHub's shared runners
  sometimes measured several hundred milliseconds of Total Blocking Time on the home page, against
  0 on my machine. CI now
  runs Lighthouse three times per page and keeps the same budget.
