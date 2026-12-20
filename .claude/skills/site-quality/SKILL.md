---
name: site-quality
description: SEO, performance and accessibility rules for ga2.io, and the checks to run before CI. Use when changing a page, layout, component, style, image or content entry, or when a quality check fails.
---

# Keep ga2.io fast, findable and accessible

CI fails a PR that breaks any rule below, but a failed run costs a round
trip. Follow the rules while you write, then run the checks locally. The
checks are deterministic: if they pass here, they pass in CI.

## 1. Rules while you write

### SEO

- Every page goes through `src/layouts/Base.astro` (directly or through
  `Page.astro`). It writes the title, description, canonical, Open Graph tags
  and JSON-LD. Don't write those tags by hand in a page.
- Titles: specific, about 60 characters with the " · ga2.io" suffix, and unique
  across the site. A content title may be up to 70 characters.
- Descriptions: one sentence of 50 to 160 characters that says what the reader
  gets, unique across the site. Don't repeat the title.
- Articles pass `type="article"` and `published` (and `modified` when there is
  an `updated` date) to `Base`, plus a JSON-LD item for the page
  (`BlogPosting`, `SoftwareSourceCode`, `BreadcrumbList`).
- A page that shouldn't be indexed passes `noindex`. It drops out of the
  sitemap only if you also filter it in `astro.config.mjs`.
- A note whose real home is another site sets `canonical`. The sitemap leaves
  it out automatically.
- Internal links are root-relative and end in a slash: `/notes/slug/`. A link
  to a heading uses its generated id: `## How it's built` becomes
  `/notes/slug/#how-its-built`.
- Never rename a published file. Moving a URL needs a 301 in `public/.htaccess`.

### Performance

- No JavaScript, no web fonts (the system font stack is in
  `src/styles/global.css`), and nothing from another origin.
- Images: give every `<img>` `width` and `height` so the page doesn't shift.
  In Markdown, use a relative image (`./diagram.png`) so Astro optimizes it,
  and let `test:seo` confirm both attributes are there. Prefer SVG for diagrams; keep a photo under 200 KB.
- Keep CSS in scoped `<style>` blocks or `global.css`. Each page's total
  weight must stay under 500 KB, and Largest Contentful Paint under 2 s on a
  throttled mobile run.

### Accessibility (WCAG 2.2 AA)

- One `h1` per page, and heading levels that go down one step at a time. A
  list component that prints headings (`NoteList`, `ProjectCard`) takes a
  `level` prop: pass `2` when it sits right under the page's `h1`.
- Link text says where it goes; no "click here". Images have `alt` text, or
  `alt=""` when they are decoration.
- Colors come from the tokens in `global.css`. A new color is a token in both
  themes with its contrast ratio in the comment at the top of that file.
- Every control is a real `<a>`, `<button>` or form element, reachable by
  keyboard, with a visible focus outline.

## 2. Run the checks

```sh
npm run build            # type-check and build to dist/
npm run test:seo         # about a second, no browser
npm run test:a11y        # axe-core on every page, CSP, search (needs Chromium)
npm run test:lighthouse  # about 3 minutes (needs Chrome)
```

`npm test` runs the first two checks after the build. Run Lighthouse when you
change a layout, a component, CSS or an image, or add a kind of page. Content
edits rarely need it.

Chromium: in a cloud session, set `CHROMIUM_PATH` and `CHROME_PATH` to the
pre-installed Chromium (`ls /opt/pw-browsers`). On Greg's Windows machine,
point both at Chrome in PowerShell:

```powershell
$env:CHROMIUM_PATH = "C:\Program Files\Google\Chrome\Application\chrome.exe"
$env:CHROME_PATH = $env:CHROMIUM_PATH
```

## 3. When a check fails

| Message | Fix |
| --- | --- |
| `description is N characters` | Rewrite the front matter `description` to 50 to 160 characters |
| `same title as` / `same description as` | Make the page's title or description specific to it |
| `broken link` | Fix the path, or the entry it points at is a draft or renamed |
| `has no trailing slash` | Add the slash: each missing one costs a redirect |
| `no element with id` | The heading text changed; update the `#fragment` |
| `has no width and height` | Add both attributes to the `<img>` |
| `is noindex but listed` / `its canonical is` | Filter the page out of the sitemap in `astro.config.mjs` |
| axe `heading-order` | Pass `level={2}` to the list component, or fix the heading levels |
| axe `color-contrast` | Use a color token; don't lighten text to "muted" on a tinted background |
| Lighthouse `categories:*` below the minimum | Open the HTML report in `.lighthouseci/` and fix the failing audit |
| Lighthouse budget (`largest-contentful-paint`, `resource-summary`) | Shrink or remove the heavy image, CSS or file the report names |

Don't lower a threshold in `lighthouserc.json` or `scripts/seo.mjs`, or skip
a check, to get green. If a rule is wrong for a real case, say why in the PR
and ask Greg.

`scripts/seo.mjs` checks the same things for every page that Lighthouse's SEO
category checks for seven pages, so a fix there usually fixes both.
