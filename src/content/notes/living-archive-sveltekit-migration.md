---
title: "Migrating an approved prototype to SvelteKit"
description: "An incremental migration strategy that preserves the design while introducing static routes, content validation and safer publishing."
published: 2026-12-13
kind: build-log
tags: [sveltekit, migration, testing, webdev]
project: living-archive
updated: 2026-12-14
---

## Preserve the baseline first

Version 22 is my approved visual reference. Version 23 adds the content and behavior reference, and v24 brings Markdown and separate graphics improvements. Rewriting all of the interaction code at once would make visual regressions and functional defects hard to isolate. So my first SvelteKit implementation wraps the existing rendering and interaction engine in a persistent compatibility layout.

The stack is SvelteKit 2.70.4, Svelte 5.61.0, TypeScript 5.9.3, Vite 6.4.6 and adapter-static 3.0.11, as pinned in the benchmark dependency lockfile. These are the versions I used for the migration at the time, not a recommendation to install those releases now.

## Routes and first paint

The new structure adds `/`, `/time/`, `/thought/`, `/connections/`, `/archive/` and individual `/stories/<id>/` routes. Query parameters can keep the selected subject and where a story was opened from. The compatibility layer still recognizes the old hash-based addresses. Route-specific composition and appearance are set up before the stylesheet is processed, and prerendering selects the initial exhibit. I did this to fix the initial layout instability I saw in the bake-off, but I still need compiled browser measurements to confirm it.

I moved the nine original artwork and font resources out into separate files without changing their bytes. That sets up caching and route-specific delivery. It doesn't prove the initial production bundle is fully optimized. The original graphics code and global listeners have to be replaced or isolated bit by bit as native Svelte components take over.

## Fix a route mismatch, not the build guard

My first connected preview build compiled through Vite but failed during prerendering with `404 /time/ (linked from /)`. The catch-all route's rest parameter could include the trailing slash, while the allowlist used slugs without one. The v24.1 fix normalizes the parameter before comparing it against the existing allowlist:

```js
export function validPath(slug, graph) {
  const canonical = (slug || '').replace(/\/$/, '');
  return routeEntries(graph).some(x => x.slug === canonical);
}
```

Unknown routes are still rejected, and prerender HTTP failures are still errors. A regression test covers canonical routes and routes without the suffix. The next offline build completed all 46 pages (five shared routes and 41 stories), with ten unit tests passing and 1,544 internal references checked with no missing resources.

## Keep preview and release separate

The build commands keep private development content apart from a public release:

```bash
npm run content:validate
npm test
npm run build:preview
npm run build
```

At the handoff, the last command deliberately refuses the canonical draft-only archive. A private preview has noindex/nofollow metadata, but it still has to sit behind access control, because robots directives aren't a security boundary. The source and the published projection also need media leakage checks later.

## Migration is not complete

Checking the static output confirms that pages and referenced files exist. It doesn't confirm hydration, client-side navigation, focus, contextual continuity, route transition pacing or visual parity. The original environment blocked those compiled-browser tests. In the handoff to Codex, I made baseline acceptance the first gate, ahead of native component refactoring, full Markdown processing and production optimization.

---

*Part 5 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
