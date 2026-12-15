---
title: "Migrating an approved prototype to SvelteKit"
description: "An incremental migration strategy that preserves the design while introducing static routes, content validation and safer publishing."
published: 2026-12-13
kind: build-log
tags: [sveltekit, migration, testing, webdev]
project: living-archive
---

## Preserve the baseline first

Version 22 is the approved visual reference. Version 23 adds the content and behavior reference; v24 introduces Markdown and independent graphics improvements. Rewriting all of the interaction code at once would make visual regressions and functional defects difficult to isolate. The first SvelteKit implementation therefore uses a persistent compatibility layout around the existing rendering and interaction engine.

The selected stack is SvelteKit 2.70.4, Svelte 5.61.0, TypeScript 5.9.3, Vite 6.4.6 and adapter-static 3.0.11, as pinned in the benchmark dependency lockfile. These are the historical versions used in the migration, not recommendations to install the latest releases.

## Routes and first paint

The new structure introduces `/`, `/time/`, `/thought/`, `/connections/`, `/archive/` and individual `/stories/<id>/` routes. Query parameters can retain selected subjects and the story's origin. The compatibility layer recognizes the earlier hash-based addresses. Route-specific composition and appearance are initialized before the stylesheet is processed, and prerendering selects the initial exhibit. This is intended to address the initial layout instability observed in the bake-off; compiled browser measurements are still necessary.

The nine original artwork and font resources were externalized without changing their bytes. This provides a foundation for cacheability and route-specific delivery, not proof that the initial production bundle is fully optimized. The original graphic code and global listeners must be progressively replaced or isolated as native Svelte components assume ownership.

## Fix a route mismatch, not the build guard

The first connected preview build compiled through Vite but failed in prerendering with `404 /time/ (linked from /)`. The catch-all route's rest parameter could include the trailing slash, while the allowlist used slash-free slugs. The v24.1 fix normalizes the parameter before comparing against the existing allowlist:

```js
export function validPath(slug, graph) {
  const canonical = (slug || '').replace(/\/$/, '');
  return routeEntries(graph).some(x => x.slug === canonical);
}
```

The correction preserves rejection of unknown routes. Prerender HTTP failures remain errors. A regression test covers canonical and unsuffixed routes. The subsequent offline build completed all 46 pages (five shared routes and 41 stories), with ten unit tests passing and 1,544 internal references checked without missing resources.

## Keep preview and release separate

The build commands distinguish private development content from a public release:

```bash
npm run content:validate
npm test
npm run build:preview
npm run build
```

At the handoff, the final command intentionally refuses the canonical draft-only archive. A private preview has noindex/nofollow metadata, but it must remain access-controlled; robots directives are not a security boundary. The source and published projection also need future media leakage checks.

## Migration is not complete

Static output verification confirms that pages and referenced files exist. It does not confirm hydration, client-side navigation, focus, contextual continuity, route transition pacing or visual parity. Those compiled-browser tests were blocked by the original environment. The handoff to Codex explicitly makes baseline acceptance the first gate before native component refactoring, full Markdown processing and production optimization.

---

*Part 5 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
