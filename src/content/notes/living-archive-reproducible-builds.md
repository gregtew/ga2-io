---
title: "Reproducible builds in a restricted environment"
description: "How a lockfile-verified offline dependency bundle restored compilation and enabled a repository-based engineering handoff."
published: 2026-12-13
kind: build-log
tags: [npm, supply-chain, reproducible-builds, ai-assisted-development]
project: living-archive
---

## The environment was part of the engineering problem

The original Linux execution environment had Node and npm but could not resolve the public npm registry. The four-framework bake-off therefore moved to a connected Windows workstation. Native Windows exposed a separate runner defect: Python attempted to launch npm directly, while the executable was available as npm.cmd. The runner was corrected and all four candidates completed the benchmark.

Repeatedly asking me to compile every change was not an acceptable long-term workflow. Rather than changing network policy, the project used the package manager's offline cache and the exact dependency lockfile.

## Export and verify, then install

A connected environment downloaded the public registry tarballs required for Linux x64 glibc, including the applicable platform-specific packages. The export utility did not execute package lifecycle scripts or export credentials. The import utility verified the package inventory and every SHA-512 integrity value against the already established project lockfile, not merely an accompanying bundle manifest.

Fifty unique compatible archives were verified. The Linux environment used Node 22.16.0 and npm 10.9.2. The offline install succeeded twice, including with a fresh cache, using the equivalent of:

```bash
npm ci --offline --ignore-scripts --no-audit --cache /path/to/verified-cache
npm test
npm run build:preview
```

For this pinned dependency set, disabling lifecycle scripts did not prevent compilation. This is not a general promise about every npm package. A different platform or lockfile requires a compatible bundle. Integrity verification and offline reproducibility are not substitutes for vulnerability analysis, dependency provenance review or a connected advisory audit.

## What was actually verified

The v24.1 SvelteKit preview compiled with 46 generated routes and ten passing unit tests. The consolidated workspace also passed static link checks and a synthetic draft-exclusion test. The preview is private, and the draft-only public build intentionally fails.

A separate browser restriction prevented local HTTP navigation in Chromium (`net::ERR_BLOCKED_BY_ADMINISTRATOR`). Standalone content rendering and static file inspection remained possible, but compiled browser acceptance and real application performance measurements were not established. The restriction was not bypassed.

## Moving from chat to a development repository

The project was handed over to Codex after the visual identity, framework selection and first compilation baseline had been established. A consolidated workspace includes source, lockfile, architecture decision records, reference screenshots, performance evidence and AGENTS.md instructions defining design invariants and release safeguards. I've since moved development to Codex. No subsequent Codex implementation results are included in this retrospective.

The immediate engineering priority is browser acceptance of the compiled baseline. After that, the compatibility layer can be replaced in reviewable increments. The intended workflow includes Git-based changes, automated testing, private previews, security checks and explicit publication approval. The original handoff did not provision a production hosting environment or deploy the website.

## Lessons for AI-assisted engineering

A conversational prototype is useful for exploring design, but production engineering needs durable source control, reproducible dependencies, measurable acceptance criteria and explicit decision authority. The handoff is successful when a new development environment can preserve both the technical behavior and the creative rationale without relying on an agent's recollection of a long conversation.

---

*Part 6 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
