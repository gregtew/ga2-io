---
title: "Optimizing the graphics without redesigning the experience"
description: "Scaling a knowledge graph and moving artistic image processing off the main thread."
published: 2026-12-13
kind: build-log
tags: [performance, svg, canvas, web-workers]
project: living-archive
---

## Optimize the work, not merely the framework

The bake-off exposed two common bottlenecks: rendering thousands of graph nodes and calculating artistic pigment animation data on the browser's main thread. Neither was inherently a framework problem. The v24 increment addressed the two graphics engines while retaining the approved illustrations and interface.

## Connections: progressive detail

The earlier renderer repeatedly searched relationships, created many SVG elements and measured labels even when the visitor could not meaningfully distinguish them. Version 24 indexes adjacency, batches DOM insertion, shares coordinate transformations and bounds the label workload. Above 100 eligible entries, it also distributes dense groups, culls out-of-view points and samples representative points in screen-space cells. Selected topics receive priority and the archive index still provides access to every entry.

| Entries | v23 redraw median | v24 redraw median | v24 points shown |
| --- | --- | --- | --- |
| 41 | 9.8 ms | 10.0 ms | 41 |
| 100 | 25.3 ms | 23.2 ms | 100 |
| 1,000 | 513.8 ms | 68.1 ms | 291 |
| 5,000 | 8,294 ms | 110.3 ms | 317 |

The 5,000-entry result is about 75 times faster in this particular laboratory comparison. The workloads are not equivalent at high density: fewer nodes and edges are deliberately drawn. The 8,294 ms baseline is from the earlier reference run because a repeat timed out. Measurements are desktop direct-content Chromium synchronous redraw medians, not continuous animation frame rates. Small datasets retain the original composition.

Representative sampling is not yet interactive cluster aggregation. At 110 ms, dense redraws still exceed the 16.7 ms frame budget for 60 FPS. Spatial indexing, semantic clustering, incremental updates, keyboard access and a possible hybrid Canvas/SVG renderer deserve further evaluation.

## Thought: isolate image processing

The artistic hemisphere fills with pigment in a sequence that originally required pixel analysis and stage/timing calculation on the UI thread. The approved visual effect is worth retaining; delaying input handling to calculate it is not.

Version 24 transfers the pigment canvas to a dedicated worker using OffscreenCanvas, prepares the existing hue/stage/delay data away from the main thread and begins prewarming creative assets on entering Thought. It retains the original classification, easing, color sequence and 2,080 ms duration. Unsupported browsers fall back to the original implementation. Reduced-motion mode presents the completed region.

In two direct-content Chromium trials per version with a 4× CPU slowdown, observed interaction event maxima fell from 272/288 ms to 56/64 ms. The recorded main-thread long-task totals were 215/276 ms before optimization and zero in both optimized trials. The sampled 95th-percentile frame intervals remained approximately 16.7 ms. These are limited lab samples, not field INP or cross-browser guarantees. They used no network throttling and do not establish a change in LCP.

## The principle

The framework should coordinate the experience; specialized graphics engines should do only the work necessary to draw it. The greatest efficiency gain in this phase came from improving the algorithms and moving computation away from the UI thread, not from changing visual intent or declaring a framework inherently faster.

The standalone v24 prototype was tested; equivalent results still need confirmation in the compiled application, including fallback behavior, physical devices and accessibility. Asset delivery for Thought remains a separate optimization workstream.

---

*Part 4 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
