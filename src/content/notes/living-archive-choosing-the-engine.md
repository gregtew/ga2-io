---
title: "Choosing the engine for the Living Archive"
description: "A controlled comparison of Astro, Astro with Svelte, SvelteKit and Next.js against the Living Archive workload."
published: 2026-12-13
kind: write-up
tags: [architecture, performance, sveltekit, astro, nextjs]
project: living-archive
---

## Requirements before preference

The approved site behaves like an interactive digital exhibition with a substantial editorial foundation. Static delivery, Markdown authoring and efficient first paint matter; so do subject continuity, shared state and transitions between visual exhibits. Learning another framework was a secondary benefit, not the selection criterion. The existing Astro implementation of ga2.io was not a reason to impose the same stack on gregtew.com.

Astro provides a content-first foundation and selective hydration. SvelteKit provides an integrated application layout and reactive state model. Next.js provides React Server/Client Component boundaries and broader full-stack capabilities. Astro with Svelte combines content collections and selective delivery with Svelte's component model, but introduces an integration boundary for persistent cross-route state. All four can use the same SVG, Canvas and browser animation primitives.

## Method

Four static integration candidates shared the artwork, fonts, content fixture and graphics routines. The Windows test machine used Node 26.13.1, Python 3.12.10 and Chromium 160.0.8195.19. Seven cold loads of five routes on desktop and simulated mobile yielded 280 observations. Mobile used a 390 × 844 viewport, 4× CPU slowdown, 1.6 Mbps downstream and 150 ms network latency. The desktop viewport was 1440 × 1000. The study included eight warm navigation journeys and 48 graph redraw measurements. All four candidates installed, built and completed their tests after a Windows npm subprocess compatibility correction.

The candidates are comparable integration slices, not four fully optimized releases. The single navigation journey per candidate and profile is particularly important when interpreting the results.

## Initial delivery

Median simulated mobile LCP, milliseconds (seven observations per cell):

| Route | Astro | Astro + Svelte | SvelteKit | Next.js |
| --- | --- | --- | --- | --- |
| Home | 956 | 908 | 912 | 1,036 |
| Time | 708 | 792 | 856 | 948 |
| Thought | 4,588 | 4,668 | 4,944 | 5,244 |
| Connections | 776 | 756 | 868 | 960 |
| Story | 776 | 784 | 896 | 1,016 |

Measured Home JavaScript transfer (including Resource Timing transfer overhead) was 8.5, 9.0, 51.5 and 137.9 KiB respectively. The corresponding interactive exhibit transfers were 21.8, 38.4, 60.1 and 151.1 KiB. Astro's delivery advantage is clear in this implementation. The Thought page misses the mobile LCP budget in every candidate; investigate the actual LCP element and network waterfall before attributing the problem solely to artwork.

## Interactive navigation

| Mobile route-ready observation | Astro | Astro + Svelte | SvelteKit | Next.js |
| --- | --- | --- | --- | --- |
| Time → Thought | 390 ms | 391 ms | 172 ms | 469 ms |
| Thought → Connections | 875 ms | 860 ms | 265 ms | 921 ms |

SvelteKit had the shortest observed mobile readiness time on both legs. The figures include automation/readiness overhead and may depend on prefetching and integration differences. They are not repeated, statistically established framework rankings. Nevertheless, they provide a useful signal for a site that encourages continuous movement between views.

## What the test exposed beyond framework choice

All candidates took roughly five seconds to synchronously redraw a 5,000-entry SVG graph. The creative pigment reveal also generated mobile main-thread stalls. The rendering algorithms need optimization independent of the UI framework.

SvelteKit and Next.js also had larger observed homepage layout-shift sums than the Astro implementations. A likely cause was route-specific styles applied after initial client initialization. That is an implementation defect to correct and retest, not a reason to dismiss either framework. The original metric was a raw layout-shift sum, not the official CLS session-window calculation.

## Decision: SvelteKit, with a retained alternative

SvelteKit was selected for the initial migration because integrated state, routing and motion fit the exploration experience, and the measured delivery penalty versus Astro with Svelte was considered acceptable relative to the promising navigation results. Astro with Svelte remains the fallback if the selected implementation misses its quality gates. Next.js was viable but had a larger client payload without a demonstrated compensating benefit for this static-first workload.

The decision prioritizes experience and efficiency, not a universal framework ranking. Reopen it if repeated comparable journeys, corrected layout stability, visual fidelity or delivery budgets fail. The original target budgets include mobile LCP ≤2 seconds, desktop LCP ≤1.2 seconds, INP ≤100 ms, CLS ≤0.02 and 60 FPS animation on representative devices. These are engineering targets, not achieved field metrics. Full native parity and release validation were pending at the handoff.

## References for the architecture

- [Astro islands](https://docs.astro.build/en/concepts/islands/)
- [Astro Content Collections](https://docs.astro.build/en/guides/content-collections/)
- [SvelteKit page options](https://svelte.dev/docs/kit/page-options) and [static adapter](https://svelte.dev/docs/kit/adapter-static)
- [Next.js Server and Client Components](https://nextjs.org/docs/app/getting-started/server-and-client-components) and [static exports](https://nextjs.org/docs/app/guides/static-exports)

The aggregate benchmark data accompanying this series provides medians and ranges for the cold-route tests. These are local laboratory results, not real-user Core Web Vitals.

---

*Part 3 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
