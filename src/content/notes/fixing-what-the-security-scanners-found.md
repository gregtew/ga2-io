---
title: Fixing what the security scanners found
description: The first findings from CodeQL, Scorecard and Dependabot on ga2.io, which ones I fixed, and which ones I dismissed and why.
published: 2026-12-19
kind: build-log
tags: [security, github-actions, supply-chain]
project: ga2-io
---

A few hours after [adding the security checks](/notes/devsecops-checks-for-a-static-site/), the
Security tab had its first findings. They fell into three groups: things to fix, things to dismiss
with a reason, and things that only time fixes.

## Fixed

**The deploy trigger.** Scorecard scored Dangerous-Workflow 0 out of 10 for the same thing zizmor
had flagged: the deploy workflow ran on `workflow_run` and checked out a commit named by the event.
I'd argued that was safe, and it was, because the job only ran for a push to `main` from this
repository. But a check I have to argue with on every run is worth removing. Deploy is now a
reusable workflow that CI calls as its last job, after `build-and-check` passes on a push to
`main`. The order is the same, the deploy builds the commit CI just tested, and there's no event
payload to trust. One catch: CI cancelled superseded runs on every branch, which on `main` could
now cancel a deploy halfway through an upload. It only cancels PR runs now.

**A race in the test server.** CodeQL found one real issue in the code: `scripts/serve.mjs`, the
little server the accessibility tests use, called `stat()` to see whether a path was a folder and
then read it. That's a check-then-use race. It only ever runs in CI against `dist/`, so nothing
could exploit it, but the fix was three lines: read the file, and fall back to `index.html` when
the read fails because it's a folder.

**No license.** Scorecard's License check scored 0 because the repository had no license file,
which meant all rights reserved: public to read, but nobody could legally reuse any of it. The code
is now MIT and the writing CC BY 4.0, so people can reuse both as long as they credit me.

## Dismissed, with a reason

Dependabot raised three medium alerts in `css-what`, pulled in by SVGO, which Astro uses at build
time. No release of SVGO accepts the fixed version yet. The vulnerable code only parses CSS inside
my own SVG files, during the build, so it never sees untrusted input. I dismissed them as a
tolerable risk. Renovate will pull in the fix once SVGO takes it.

Some Scorecard checks don't fit a one-person static site. Fuzzing has nothing to fuzz, and Code-Review
wants a second person to approve each PR.

## Fixed by time

Scorecard's Maintained check scores 0 for any repository younger than 90 days. ga2.io started on
December 11, so that one sorts itself out in March.
