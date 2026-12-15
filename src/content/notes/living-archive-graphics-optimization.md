---
title: "Optimizing the graphics without redesigning the experience"
description: "Scaling a knowledge graph and moving artistic image processing off the main thread."
published: 2026-12-13
kind: build-log
tags: [performance, svg, canvas, web-workers]
project: living-archive
updated: 2026-12-14
---

## Optimize the work, not merely the framework

The bake-off exposed two shared bottlenecks: rendering thousands of graph nodes, and calculating artistic pigment animation data on the browser's main thread. Neither was really a framework problem. In v24 I worked on the two graphics engines and kept the approved illustrations and interface.

## Connections: progressive detail

The earlier renderer repeatedly searched relationships, created many SVG elements and measured labels even when a visitor couldn't tell them apart. Version 24 indexes adjacency, batches DOM insertion, shares coordinate transformations and bounds the label workload. Above 100 eligible entries, it also spreads out dense groups, culls out-of-view points and samples representative points in screen-space cells. Selected topics get priority, and the archive index still reaches every entry.

| Entries | v23 redraw median | v24 redraw median | v24 points shown |
| --- | --- | --- | --- |
| 41 | 9.8 ms | 10.0 ms | 41 |
| 100 | 25.3 ms | 23.2 ms | 100 |
| 1,000 | 513.8 ms | 68.1 ms | 291 |
| 5,000 | 8,294 ms | 110.3 ms | 317 |

The 5,000-entry result is about 75 times faster in this particular lab comparison. The workloads aren't equivalent at high density, because v24 deliberately draws fewer nodes and edges. The 8,294 ms baseline comes from the earlier reference run, since a repeat timed out. These are desktop Chromium synchronous redraw medians, measured directly on the content, not continuous animation frame rates. Small datasets keep the original composition.

Representative sampling isn't interactive cluster aggregation yet. At 110 ms, dense redraws still blow past the 16.7 ms frame budget for 60 FPS. Spatial indexing, semantic clustering, incremental updates, keyboard access and a possible hybrid Canvas/SVG renderer are next on my list to evaluate.

## Thought: isolate image processing

The artistic hemisphere fills with pigment in a sequence that originally needed pixel analysis and stage and timing calculations on the UI thread. I think the visual effect is worth keeping. Delaying input handling to calculate it is not.

Version 24 hands the pigment canvas to a dedicated worker using OffscreenCanvas, prepares the existing hue, stage and delay data off the main thread, and starts prewarming creative assets as soon as a visitor enters Thought. It keeps the original classification, easing, color sequence and 2,080 ms duration. Browsers without support fall back to the original implementation. Reduced-motion mode shows the completed region.

I ran two Chromium trials per version, directly on the content, with a 4× CPU slowdown. Observed interaction event maxima fell from 272/288 ms to 56/64 ms. Recorded main-thread long-task totals were 215/276 ms before the change and zero in both optimized trials. The sampled 95th-percentile frame intervals stayed around 16.7 ms. These are small lab samples, not field INP or cross-browser guarantees. I used no network throttling, and they don't show any change in LCP.

## The principle

The framework should coordinate the experience, and specialized graphics engines should do only the work needed to draw it. My biggest efficiency gain in this phase came from better algorithms and moving computation off the UI thread. It didn't come from changing the visual intent or declaring one framework faster.

I tested the standalone v24 prototype. I still need to confirm equivalent results in the compiled application, including fallback behavior, physical devices and accessibility. Asset delivery for Thought is a separate optimization job.

---

*Part 4 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
