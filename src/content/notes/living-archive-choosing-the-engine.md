---
title: "Choosing the engine for the Living Archive"
description: "A controlled comparison of Astro, Astro with Svelte, SvelteKit and Next.js against the Living Archive workload."
published: 2026-12-13
kind: write-up
tags: [architecture, performance, sveltekit, astro, nextjs]
project: living-archive
updated: 2026-12-14
---

## Requirements before preference

The approved site behaves like an interactive digital exhibition with a substantial editorial foundation. Static delivery, Markdown authoring and fast first paint matter, and so do subject continuity, shared state and transitions between visual exhibits. Learning another framework was a nice side benefit, not how I chose. The fact that I'd built ga2.io in Astro wasn't a reason to use the same stack for gregtew.com.

Astro gives a content-first foundation and selective hydration. SvelteKit gives an integrated application layout and a reactive state model. Next.js gives React Server/Client Component boundaries and broader full-stack capabilities. Astro with Svelte combines content collections and selective delivery with Svelte's component model, but adds an integration boundary for state that persists across routes. All four can use the same SVG, Canvas and browser animation primitives.

## Method

I built four static integration candidates that shared the artwork, fonts, content fixture and graphics routines. The Windows test machine ran Node 26.13.1, Python 3.12.10 and Chromium 160.0.8195.19. Seven cold loads of five routes on desktop and simulated mobile gave 280 observations. Mobile used a 390 × 844 viewport, 4× CPU slowdown, 1.6 Mbps downstream and 150 ms network latency. The desktop viewport was 1440 × 1000. I also ran eight warm navigation journeys and 48 graph redraw measurements. All four candidates installed, built and passed their tests once I fixed a Windows npm subprocess compatibility problem.

The candidates are comparable integration slices, not four fully optimized releases. Keep in mind that I ran only one navigation journey per candidate and profile when reading the results.

## Initial delivery

Median simulated mobile LCP, milliseconds (seven observations per cell):

| Route | Astro | Astro + Svelte | SvelteKit | Next.js |
| --- | --- | --- | --- | --- |
| Home | 956 | 908 | 912 | 1,036 |
| Time | 708 | 792 | 856 | 948 |
| Thought | 4,588 | 4,668 | 4,944 | 5,244 |
| Connections | 776 | 756 | 868 | 960 |
| Story | 776 | 784 | 896 | 1,016 |

Measured Home JavaScript transfer (including Resource Timing transfer overhead) was 8.5, 9.0, 51.5 and 137.9 KiB respectively. The interactive exhibit transfers were 21.8, 38.4, 60.1 and 151.1 KiB. Astro's delivery advantage is clear in this implementation. The Thought page misses the mobile LCP budget in every candidate, so I need to look at the actual LCP element and network waterfall before blaming the artwork alone.

## Interactive navigation

| Mobile route-ready observation | Astro | Astro + Svelte | SvelteKit | Next.js |
| --- | --- | --- | --- | --- |
| Time → Thought | 390 ms | 391 ms | 172 ms | 469 ms |
| Thought → Connections | 875 ms | 860 ms | 265 ms | 921 ms |

SvelteKit had the shortest observed mobile readiness time on both legs. The figures include automation and readiness overhead, and may depend on prefetching and integration differences. They aren't repeated, statistically established framework rankings. Still, they're a useful signal for a site that encourages continuous movement between views.

## What the test exposed beyond framework choice

Every candidate took roughly five seconds to redraw a 5,000-entry SVG graph synchronously. The creative pigment reveal also caused main-thread stalls on mobile. The rendering algorithms need optimizing no matter which UI framework I pick.

SvelteKit and Next.js also had larger observed homepage layout-shift sums than the Astro builds. The likely cause was route-specific styles applied after the client initialized. That's an implementation defect for me to fix and retest, not a reason to dismiss either framework. The metric I recorded was a raw layout-shift sum, not the official CLS session-window calculation.

## Decision: SvelteKit, with a retained alternative

I chose SvelteKit for the initial migration. Integrated state, routing and motion fit the exploration experience, and I judged its delivery penalty against Astro with Svelte acceptable given the promising navigation results. Astro with Svelte stays as the fallback if my implementation misses its quality gates. Next.js was viable, but it sent a larger client payload without a benefit I could demonstrate for this static-first workload.

The decision favors experience and efficiency. It isn't a universal framework ranking. I'll reopen it if repeated comparable journeys, corrected layout stability, visual fidelity or delivery budgets fail. My target budgets are mobile LCP ≤2 seconds, desktop LCP ≤1.2 seconds, INP ≤100 ms, CLS ≤0.02 and 60 FPS animation on representative devices. Those are engineering targets, not field metrics I've achieved. Full native parity and release validation were still pending at the handoff.

## References for the architecture

- [Astro islands](https://docs.astro.build/en/concepts/islands/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [SvelteKit page options](https://svelte.dev/docs/kit/page-options) and [static adapter](https://svelte.dev/docs/kit/adapter-static)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) and [static exports](https://nextjs.org/docs/app/guides/static-exports)

The aggregate benchmark data that goes with this series gives medians and ranges for the cold-route tests. These are local laboratory results, not real-user Core Web Vitals.

---

*Part 3 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
