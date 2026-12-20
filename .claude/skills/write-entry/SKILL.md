---
name: write-entry
description: Add or edit a ga2.io note, project page, security write-up or plain Markdown page. Use when asked to write, draft, edit or publish content for the site.
---

# Write a ga2.io entry

## 1. Pick the file

| What | File | `kind` or `status` |
| --- | --- | --- |
| Note | `src/content/notes/<slug>.md` | `kind`: build-log, write-up, ctf, review, til |
| Project | `src/content/projects/<slug>.md` | `status`: active, maintained, archived, idea |
| Security write-up | `src/content/security/<slug>.md` | `kind`: research, lab, policy |
| Reference primer | `src/content/reference/<topic>.md` | none |
| Reference deep dive | `src/content/reference/<topic>/<slug>.md` | none |
| Plain page | `src/pages/<name>.md` | none |

The file name is the URL, so it is permanent once published. Use short,
lowercase words with hyphens.

## 2. Check security and CTF entries before you write

This repository is public, so a committed draft is a published draft. Before
you create a security write-up or a `ctf` note, confirm:

- **Research:** the vendor's fix has shipped or the disclosure window has
  passed, and today is on or after `fixedOrWindowPassed`. If either is not
  true, stop and tell the user. Don't commit a draft.
- **CTF:** the event has closed.
- The text, code blocks and images hold no live credentials, tokens, internal
  hostnames or anyone else's data.

## 3. Front matter

The schema is in `src/content.config.ts`, and the build fails on a mismatch.
Titles are 70 characters at most. Descriptions are one sentence of 50 to 160
characters, and both must be unique across the site (`npm run test:seo`
checks). Dates are `YYYY-MM-DD`.

Note:

```yaml
---
title: Going JavaScript-free
description: How ga2.io dropped every script, kept its search, and ended up with a CSP of script-src 'none'.
published: 2026-12-11
kind: build-log
tags: [webdev, astro, php, security, csp]
---
```

Optional: `updated`, `draft: true`, `canonical` (a full URL, only when the
post's real home is another site), and `project` (a file name from
`src/content/projects`, without `.md`). A note with `project` is listed on that
project's page and links back to it. Don't also link it by hand from the
project page.

Project:

```yaml
---
title: ga2.io
description: One sentence on what it is and why it exists.
status: active
started: 2026-12-11
stack: [Astro, TypeScript, Markdown]
repo: https://github.com/gregtew/ga2-io
featured: false
---
```

Optional: `demo`, `updated`, `draft: true`.

Security write-up:

```yaml
---
title: Short, specific title
description: What the issue was and where, in one sentence.
published: 2026-12-14
kind: research
disclosure:
  vendorNotified: 2026-09-01
  fixedOrWindowPassed: 2026-11-30
  cve: CVE-2026-12345
---
```

`disclosure` is required for `research` and not used for `lab` or `policy`.
`cve` is optional.

Reference page (primer or deep dive):

```yaml
---
title: Email security
description: One sentence on what the cheat sheet covers.
reviewed: 2026-12-20
tldr:
  - Two to five one-line takeaways.
  - They render as the TL;DR box at the top.
terms:
  - term: DMARC
    definition: One plain sentence.
buildsOn: [email]   # optional: a deep dive defaults to its topic's primer
related: [ai]       # optional: pages on other topics
order: 1            # optional: sort order within the topic
tags: [email, security]
---
```

A reference page is revised in place, not dated: change `reviewed` when you
check it again. The layout prints the TL;DR, the key terms, "Start here",
"Go deeper" and "Related" from the front matter, so don't repeat them in the
body. Body sections that every page should have, in this order where they fit:
the explanation, `## Commands and records` (copyable snippets, with PowerShell
next to `sh` where they differ), `## Common mistakes`, and
`## How AI changes this`, which ends with a link to `/reference/ai/`.

Plain page:

```yaml
---
layout: ../layouts/Page.astro
title: Tools
description: One sentence.
updated: 2026-12-14
---
```

Search only indexes plain pages at the top level of `src/pages/`.

Tags are lowercase topic words. Reuse an existing tag before you add a new one
(`grep -h '^tags:' src/content/notes/*.md`). Never use `meta`.

## 4. Write

Match the voice of the existing entries:

- First person in build logs and write-ups. Plain words, specific numbers,
  short paragraphs.
- Leave in what went wrong. Project pages use the sections "The problem",
  "The approach" and "What went wrong".
- The layout prints the title as the page's `h1`. Start body headings at `##`,
  in sentence case, without skipping levels.
- Internal links end in a slash: `/notes/going-javascript-free/`.
- Give every code fence a language (`sh`, `php`, `ts`) so Prism highlights it.
- No em dashes. Parentheses are fine.
- Put images next to the entry and link them relatively,
  `![What the image shows](./diagram.png)`. Never hotlink an image: the CSP
  blocks other origins.
- No raw HTML with `style` or `on*` attributes, and no client components in MDX.
- Tables use plain `| --- |` separators. Column alignment (`| ---: |`) renders
  inline styles, which the CSP blocks.

Then edit the prose against the rules in `.claude/skills/unslop/SKILL.md`.
Two site exceptions apply: parentheses are fine, and first person stays.

## 5. Check

```sh
npm run build
npm test
```

`npm test` runs the SEO and link check, then the accessibility check. The
`site-quality` skill explains each failure message. To confirm search finds the entry, run `php -S localhost:8000 -t dist` and open
`/search/?q=<a word from the title>`.

Commit with a subject like `Add note: <title>`.
