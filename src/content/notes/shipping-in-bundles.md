---
title: Shipping ga2.io in bundles instead of on every merge
description: Why ga2.io now has a release branch between feature work and production, and the small CI rule that keeps work from skipping it.
published: 2027-01-01
kind: build-log
tags: [github-actions, automation, architecture]
project: ga2-io
---

Until today, every merge to `main` on this site went straight to production. That was fine while
the site was being built. It's less fine now that dependency updates, entries synced from my other
projects and my own changes all arrive as separate pull requests, because each one was its own
deploy. I wanted to decide when the site changes, and ship several things together.

## Two branches

Feature branches now merge into `release`, which deploys nothing. When I'm ready to ship, one pull
request merges `release` into `main`, and its commit list is the contents of the bundle. `main` is
exactly what's live.

The other option was to keep only `main` and deploy with a button. It needed fewer changes, but an
urgent fix would have shipped along with everything else waiting on `main`. With two branches, a
`hotfix/` branch goes to `main` alone and is merged back into `release` afterward.

The deploy job didn't change at all. It still runs after CI passes on a push to `main`, and it still
builds the commit CI just tested.

## Keeping work from skipping the line

A pull request opened against `main` out of habit would ship early. So the first step of the
main CI job now fails any pull request to `main` that doesn't come from `release`, a
`hotfix/` branch or GitHub's Revert button. I put it inside the existing job because the branch rules already
require that job to pass. A new job would have blocked nothing until I remembered to require it.

The branch's name had a side effect. zizmor, which audits the workflows, treats a push to a branch
called `release` as publishing, and it failed CI for using a shared npm cache there. I turned the
cache off in that job instead of ignoring the finding. The installs download everything again.

## What to watch for

- **Release pull requests need a merge commit.** A squash gives `main` a commit that `release`
  doesn't have, so the next release would list the same work again and could conflict.
- **Reverting a release has a catch.** Git still counts the reverted work as merged, so it won't
  ship again until I revert the revert on `release`.
- **The other repositories need an update.** They call this site's sync workflow at a pinned
  commit, and the pinned version still opens pull requests against `main`. The new CI step fails
  those until each repository moves its pin.
