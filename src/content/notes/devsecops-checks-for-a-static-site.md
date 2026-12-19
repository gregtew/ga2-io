---
title: Adding DevSecOps checks to a static site's repository
description: CodeQL, zizmor, dependency review and OpenSSF Scorecard on ga2.io, and the settings that make them count.
published: 2026-12-19
kind: build-log
tags: [security, github-actions, supply-chain, automation]
project: ga2-io
---

ga2.io has no JavaScript in the browser, no database and no login, so there isn't much to attack
on the live site. The repository is a different story. A push to `main` deploys to production once
CI passes, so anything that can get code onto `main`, or into a workflow, can change the site.

CI already did a fair amount: every action was pinned to a commit SHA, tokens were read-only,
`npm audit` failed on a high-severity advisory, and the accessibility run doubled as a CSP and
hostile-search test. This round adds the checks that look at the code and the pipeline themselves.

## What I added

- **CodeQL** scans the TypeScript, the build scripts and the workflows on every PR, on `main`, and
  weekly, with the `security-extended` queries. It can't read PHP, so the search script still
  relies on the hostile queries in the accessibility run.
- **zizmor** audits the GitHub Actions workflows for template injection, leaked credentials,
  unpinned actions and overly broad permissions, and fails the PR on a finding.
- **Dependency review** blocks a PR that adds a package with a known high or critical
  vulnerability. `npm audit` only sees what is already installed; this sees what a PR is about to
  add.
- **OpenSSF Scorecard** grades the repository's supply-chain habits weekly and publishes the score.
- **`SECURITY.md`**, so GitHub's Security tab points reporters to private vulnerability reporting
  and the full disclosure policy.

## What the first run found

zizmor flagged one thing on its first run: the deploy workflow uses the `workflow_run` trigger,
which it calls "fundamentally insecure". It usually is, because a `workflow_run` job has secrets
and often runs after code from a fork. Here the job only runs for a successful CI run on a push to
`main` from this repository, so I kept it and added an ignore comment that says why.

The bigger find came from looking at the settings. Renovate has been configured since launch, but
it has never opened a single PR, not even its onboarding one. The app was most likely never
installed, so nothing was updating the dependencies or the pinned action SHAs. Pinning without updates just freezes old versions in place.

## The settings that make it count

A check that nothing requires is a suggestion. The rest happens in GitHub's settings, not in code: a
ruleset on `main` that requires a PR and these checks and blocks force pushes, deploys limited to
`main`, secret scanning with push protection, and the Renovate app. Those are in the launch
checklist in the README.
