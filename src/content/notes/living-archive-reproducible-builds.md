---
title: "Reproducible builds in a restricted environment"
description: "How a lockfile-verified offline dependency bundle restored compilation and enabled a repository-based engineering handoff."
published: 2026-12-13
kind: build-log
tags: [npm, supply-chain, reproducible-builds, ai-assisted-development]
project: living-archive
updated: 2026-12-14
---

## The environment was part of the engineering problem

The original Linux environment I was working in had Node and npm but couldn't reach the public npm registry. So I moved the four-framework bake-off to a connected Windows workstation. Native Windows exposed a different runner bug: Python tried to launch npm directly, while the executable was actually npm.cmd. I fixed the runner and all four candidates finished the benchmark.

Compiling every change by hand on my own machine wasn't a workable long-term setup. Rather than change the network policy, I used the package manager's offline cache and the exact dependency lockfile.

## Export and verify, then install

A connected machine downloaded the public registry tarballs needed for Linux x64 glibc, including the platform-specific packages. The export utility didn't run package lifecycle scripts or export credentials. The import utility checked the package inventory and every SHA-512 integrity value against the project's existing lockfile, not just against a manifest shipped with the bundle.

That verified 50 unique compatible archives. The Linux environment used Node 22.16.0 and npm 10.9.2. The offline install succeeded twice, once with a fresh cache, using the equivalent of:

```bash
npm ci --offline --ignore-scripts --no-audit --cache /path/to/verified-cache
npm test
npm run build:preview
```

For this pinned dependency set, turning off lifecycle scripts didn't break compilation. That isn't a general promise about every npm package. A different platform or lockfile needs a compatible bundle. Integrity checks and offline reproducibility don't replace vulnerability analysis, provenance review or a connected advisory audit.

## What was actually verified

The v24.1 SvelteKit preview compiled with 46 generated routes and ten passing unit tests. The consolidated workspace also passed static link checks and a synthetic draft-exclusion test. The preview is private, and the draft-only public build fails on purpose.

A separate browser restriction blocked local HTTP navigation in Chromium (`net::ERR_BLOCKED_BY_ADMINISTRATOR`). I could still render content standalone and inspect static files, but I couldn't do compiled browser acceptance or measure real application performance. I didn't try to get around the restriction.

## Moving from chat to a development repository

I handed the project to Codex once the visual identity, framework choice and first compilation baseline were in place. The consolidated workspace includes source, lockfile, architecture decision records, reference screenshots, performance evidence and AGENTS.md instructions that define the design invariants and release safeguards. Development has since moved to Codex. This retrospective doesn't include anything I've built there since.

My immediate priority is browser acceptance of the compiled baseline. After that, I can replace the compatibility layer in reviewable steps. The workflow I'm aiming for has Git-based changes, automated tests, private previews, security checks and explicit approval before anything is published. The original handoff didn't set up production hosting or deploy the site.

## Lessons for AI-assisted engineering

A conversational prototype is great for exploring design, but production engineering needs durable source control, reproducible dependencies, measurable acceptance criteria and clear decision authority. I count a handoff as successful when a new development environment can keep both the technical behavior and the creative reasoning without relying on an agent's memory of a long conversation.

---

*Part 6 of the Living Archive engineering series. Start with the [project overview](/projects/living-archive/).*
