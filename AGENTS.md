# AGENTS.md

ga2.io is a static Astro site with no client-side JavaScript, a strict CSP, and one
PHP script for search. Most of the rules below exist because of those three facts.
CI checks most of them, so breaking one usually fails CI.

## Commands

Node 22 (`.nvmrc`).

```sh
npm ci
npm run dev                        # http://localhost:4321 (no search: it needs PHP)
npm run build                      # astro check + build to dist/
npm run test:seo                   # after a build: titles, descriptions, canonicals, sitemap, links
npm run test:a11y                  # after a build: axe, CSP, one-h1 and search checks
npm test                           # test:seo then test:a11y
npm run test:lighthouse            # after a build: Lighthouse scores and budgets (about 3 minutes)
php -S localhost:8000 -t dist      # after a build: try /search/?q=astro
```

`test:a11y` needs Chromium. Run `npx playwright install chromium`, or set
`CHROMIUM_PATH` to an installed Chrome (`test:lighthouse` reads `CHROME_PATH`).
Without PHP it skips the search checks unless `REQUIRE_PHP=1` (CI sets it).

Before you open a PR, `npm run build` and `npm test` must pass. Also run
`npm run test:lighthouse` when you change a layout, component, style or image.

## Hard rules

**No JavaScript in the output.** The CSP is `script-src 'none'`. Don't add
`<script>` (JSON-LD data blocks are the only exception), `client:*` directives,
`<ClientRouter />`, `prefetch`, `is:inline` scripts, or `on*` attributes. If a
feature seems to need JS, do it in HTML, CSS or at build time, or ask first.

**No inline styles.** `style-src 'self'` blocks `style=""` attributes and
`<style define:vars>`. Keep `inlineStylesheets: 'never'`, `assetsInlineLimit: 0`
and Prism (Shiki writes inline styles). Scoped `<style>` in `.astro` files is
fine: it builds to an external file. Markdown tables can't use column alignment
(`| ---: |`): it renders `style="text-align: ..."` on every cell.

**The CSP lives in `public/.htaccess`, on one line.** `scripts/serve.mjs` reads
it from there with a regex for the tests, and `public/search/index.php` sends
its own copy. Change both files in the same PR. Don't turn on Astro's
`security.csp` option.

**Same origin only.** No third-party fonts, images, embeds, analytics or CDNs.
The CSP blocks them and Lighthouse fails on any third-party request.

**Search input is hostile.** In `public/search/index.php`, never use the query
in a file path, a shell, or a regex without `preg_quote`, and escape every value
with `h()`. It must work without mbstring (`php -n`). When you change it, add a
hostile query to `searchChecks` in `scripts/a11y.mjs`.

**`set:html` only takes trusted, build-time strings.** Never pass it request
data or text fetched from another site.

**Read content through `src/lib/content.ts`.** Its getters drop drafts in
production builds. A direct `getCollection()` call in a page, feed or the search
index publishes drafts.

**URLs are permanent.** Trailing slash always (`trailingSlash: 'always'`).
Don't rename a published entry's file. If a URL must move, add a 301 in
`public/.htaccess`.

**Accessibility is WCAG 2.2 AA.** One `h1` per page (the test counts them).
Use the color tokens in `src/styles/global.css`. A new color becomes a token in
both themes, with its contrast ratio added to the comment at the top of that file.

**SEO and performance are checked too.** `scripts/seo.mjs` and Lighthouse
(`lighthouserc.json`: performance 95, and 100 in accessibility, best practices
and SEO) fail CI on a missing or duplicate title or description, a bad
canonical, a broken internal link or `#fragment`, an image without
`width`/`height`, or a page over budget. Use the `site-quality` skill when you
change a page, layout, component, style, image or entry. Don't lower a
threshold or skip a check to get green.

**GitHub Actions:** pin every action to a full commit SHA with a version comment,
keep `permissions: contents: read` and `persist-credentials: false`. Never read,
print or change the deploy secrets.

**Branches:** start every feature branch from `release` and open its PR against
`release`, never `main`. Merging to `release` deploys nothing. `main` is
production: every push to it deploys once CI passes and `DEPLOY_ENABLED` is set.
It takes only a release PR (`release` into `main`), an urgent `hotfix/*`
branch, or a revert, and CI fails any other PR. Open or merge a PR to `main` only
when Greg asks for a release, a hotfix or a revert. Merge it with a merge commit,
never a squash. The steps are in the README under "Releases".

**Dependencies:** ask before adding any npm package. CI fails on a high-severity
`npm audit` finding, and Renovate handles updates.

## Content

- Collections and their front matter schemas are in `src/content.config.ts`.
  The build fails on a missing or too-long field. Use the `write-entry` skill
  for new notes, projects and security write-ups.
- `draft: true` keeps an entry out of production pages, search and RSS. It
  does not keep it secret: this repository is public.
- Security research is published only after the fix ships or the disclosure
  window passes, and `kind: research` needs disclosure dates. Never commit an
  embargoed write-up or an unfixed finding, even as a draft. CTF solutions go
  up after the event closes, and the same rule applies to them.
- ga2.io, gregtew.com and magicbeardcreative.com share links and conventions,
  never code. Each post has one home. Set `canonical` when it lives elsewhere.
- Search indexes notes, projects, security entries, reference pages and
  top-level `src/pages/*.md` pages only.
- Reference pages (`src/content/reference/`) are evergreen cheat sheets.
  `<topic>.md` is a topic's primer and `<topic>/<page>.md` a deep dive under
  it; the build fails on a deep dive without its primer. Bump `reviewed` when
  you revise one. Reference material comes only from work on ga2.io itself,
  never from another repository's sync, and CI fails a `ga2-sync/` PR that
  touches it.
- This repository documents its own work. When a PR changes how the site works
  (a feature, a fix that took digging, a decision, something that failed), add
  or update a note with `project: ga2-io` in the same PR, using the `ga2-log`
  skill. Skip it for routine changes.
- Other repositories send entries through `ga2-log` too, as PRs from
  `ga2-sync/<label>` branches (`.github/workflows/ga2-sync.yml` is the reusable
  workflow they call). Review those like any content PR. If one undoes an edit
  made here, fix the source repository's `ga2/` copy, or the next sync undoes
  it again.

## Working here

- Astro 7, TypeScript 6 and Zod 4 (`astro/zod`) may be newer than what you
  know. Check the Astro docs MCP server in `.mcp.json` before you rely on memory.
- Markdown renders with Sätteri, Astro 7's default processor. The
  `markdown.remarkPlugins` and `markdown.rehypePlugins` options are deprecated,
  and rehype plugins set there don't run. remark and rehype plugins need the
  `unified()` processor from `@astrojs/markdown-remark`. Ask before switching,
  because it adds a dependency.
- Skills are in `.claude/skills/`. `unslop` and `technical-writing` are vendored
  and pinned (see `.claude/skills/VENDORED.md`). Don't edit them. Where they
  conflict with this file, this file wins: two-space indentation, and first
  person in build logs.
- For a security review of a branch, use the built-in `/security-review`.
- Commit subjects are imperative and in sentence case, with no type prefix:
  "Add note: Going JavaScript-free".
