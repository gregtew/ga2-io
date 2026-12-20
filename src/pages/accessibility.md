---
layout: ../layouts/Page.astro
title: Accessibility
description: How ga2.io meets WCAG 2.2 level AA, how every build is tested, and how to report a barrier.
updated: 2026-12-11
---

This site targets [WCAG 2.2](https://www.w3.org/TR/WCAG22/) level AA. In practice that means:

- Semantic landmarks, one `h1` per page, headings in order, and a skip link.
- Visible focus outlines on everything you can tab to.
- Text contrast of at least 4.5:1 in both the light and dark themes.
- No autoplaying motion; animation respects your reduced-motion setting.
- Every page works without JavaScript; the site runs none.

Every page is checked with [axe-core](https://github.com/dequelabs/axe-core) in both the light
and dark themes, and key pages with Lighthouse, on each change. I also test with a keyboard and
a screen reader before big releases.

## Found a problem?

If something here is hard to use, please tell me: open an issue on
[GitHub](https://github.com/gregtew/ga2-io/issues) or reach me through
[gregtew.com](https://gregtew.com/). I'll reply and fix it.
