---
title: Going JavaScript-free
description: How ga2.io dropped every script, kept its search, and ended up with a CSP of script-src 'none'.
published: 2026-12-11
kind: build-log
tags: [webdev, astro, php, security, csp]
project: ga2-io
---

The first build of ga2.io already shipped almost no JavaScript. Astro renders everything to static
HTML, so the only script on the site was [Pagefind](https://pagefind.app/) powering search. That
one script was enough to shape the security policy, though, so I took it out. ga2.io now runs no
JavaScript at all, and the browser is told to refuse any that turns up.

## Why bother

"Almost no JavaScript" still meant a policy that allowed some. To run Pagefind, the
Content-Security-Policy needed `script-src 'self'`, `connect-src 'self'` for the index fetches,
and `'wasm-unsafe-eval'` for its WebAssembly. Each one is a reasonable exception, and each one is
something I'd have to explain to anyone reading the headers on a site that's meant to be about
security.

With no scripts, the policy says exactly what the site does:

```text
script-src 'none'
```

If something ever manages to inject markup into a page, it has no way to run. There's also no
supply chain to watch for that part of the site, no bundle to audit, and nothing that behaves
differently when a reader turns JavaScript off.

## Step one: an archive instead of search

The quick fix was to delete the search page and replace it with
[/archive/](/archive/): one static page that lists every note, project and security entry by
year. For a site this size, a single page and Ctrl+F covers most of what search would do. I
pointed a plain GET form at DuckDuckGo with a `site:ga2.io` query for the rest, which meant
`form-action` had to allow `https://duckduckgo.com`.

That worked, but it sent readers off the site to search it, and I wanted search to be part of
the site.

## Step two: search on the server

Search doesn't need the browser at all. The work just moves to the server:

- **At build time**, Astro writes `search/index.json` with every page as plain text (title,
  description, body), plus an empty results page that uses the site's normal layout.
- **At request time**, `GET /search/?q=…` hits a small PHP script. It reads the index, scores
  each page (a match in the title counts most, then the description, then the body), and prints
  the top 20 results into that results page.

No database, no state between requests. The DreamHost plan already runs PHP, so this added nothing
to the hosting. The search form submits to the site itself, so `form-action` went back to
`'self'`.

Because the script takes user input, it's written defensively: the query is capped at 100
characters and 8 terms, every value it prints is HTML-escaped, and nothing from the request is
ever used in a file path, a shell, or a regex without escaping. It only answers GET and HEAD, and
it sends its own CSP so it stays locked down even when it's served outside Apache.

## The Windows surprise

Search worked on the server and in CI, then came back as a blank page on my Windows machine. A
fresh PHP install from winget has no `php.ini`, so the `mbstring` extension is off, and every
`mb_*` call was a fatal error.

The fix was to use `mbstring` when it's there and fall back to PCRE's `/u` mode when it isn't, for
lowercasing, length, slicing and UTF-8 checks. The test suite now also runs search under
`php -n` (no ini file at all), so that setup can't break quietly again.

## Smaller things that came along

- **Syntax highlighting uses Prism, not Shiki.** Shiki writes inline `style` attributes, which a
  strict `style-src 'self'` blocks. Prism uses CSS classes, so the colours live in the stylesheet.
- **Dark mode follows the system.** `prefers-color-scheme` in CSS does what a theme toggle script
  would, with no script.

## Keeping it that way

Rules nobody checks don't last, so the build checks:

- The accessibility check fails the build if any page has an executable `<script>`. JSON-LD data
  blocks are the only `<script>` tags allowed, because the browser never runs them.
- CI starts the PHP server and runs real searches, including XSS-shaped queries like
  `<script>alert(1)</script>`, and fails if any of it comes back unescaped.

The result is a site that's a little more work to add features to, and much easier to reason
about. More on the build is on the [project page](/projects/ga2-io/).
