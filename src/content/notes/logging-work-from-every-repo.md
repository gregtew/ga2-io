---
title: Logging work from every repository to ga2.io
description: How my other projects now write their own ga2.io entries and send them here as pull requests, without me remembering to.
published: 2026-12-14
kind: build-log
tags: [automation, github-actions, content-architecture, ai-assisted-development]
project: ga2-io
---

ga2.io only works as a lab notebook if the notebook gets written. The work happens in other
repositories, though, and by the time something ships I've moved on to the next thing. So I
stopped relying on remembering. Each project now writes its own entries as part of the work, and
they arrive here as pull requests.

## A skill that runs at the end of a task

The piece that does the writing is a Claude Code skill called `ga2-log`. Each repository that
uses it has a short section in its `CLAUDE.md`: before a task is finished, decide whether it was
worth an entry. A shipped feature, a bug that took real digging, a choice between frameworks, a
launch, or something that failed all count. Dependency bumps and typo fixes don't.

When a task counts, the skill reads this repository's current schema and writing rules from
GitHub, checks which entries already exist, and writes or updates Markdown. One project page per
repository, and at most one new note per task. It doesn't ask first. The pull request is where I
review it.

## Each repository keeps its own copy

A repository's entries live in a `ga2/` folder that mirrors this repository's layout, so
`ga2/src/content/notes/foo.md` lands at `src/content/notes/foo.md` here. That copy is the source
of truth for the entries the repository owns, and it's committed with the work it describes.

An entry's identity is its file path, because the file name is its URL here. That gave me simple
rules for updates:

- A note that hasn't reached `main` here yet can change freely.
- A published note gets fixes and an `updated` date, but its account of what happened stays.
  New developments get a new note.
- The project page carries the current state: status, stack and what went wrong.
- Nothing is ever deleted or renamed by the sync. Published URLs are permanent, and moving one
  needs a redirect, so that stays a decision I make by hand.

Notes now have an optional `project` field. A note that names a project shows up on that
project's page and links back to it, so the project page doesn't need hand-kept lists.

## Two ways in

Every repository sends its entries on one rolling branch here, `ga2-sync/<label>`, with one open
pull request. There are two ways to get them onto it:

1. **Directly.** When the session can write to this repository, through the GitHub MCP server, a
   signed-in `gh`, or a local clone, Claude pushes the branch and opens the pull request itself.
2. **Through a workflow.** Each repository has a small workflow that runs when `ga2/` changes on
   its `main`. It calls a reusable workflow that lives here, which copies the folder onto `main`
   and opens or updates the pull request.

Both write to the same branch, and the workflow rebuilds it from `main` plus the folder each
time. That only works if the folder holds every change, which is why the direct path writes to
`ga2/` first too.

The workflow uses a fine-grained token that can write to this one repository and nothing else.
It only accepts Markdown and images under the notes, projects and security folders, refuses
symbolic links, and never deletes. Pull requests it opens still go through the same CI as
anything else, so a bad field or an inline style fails here before it can ship.

## Private work

This repository is public, and so is every pull request and draft in it. Some of the work I
want to log isn't. A repository marked private in its `ga2/ga2.json` gets stricter writing rules
(no repository link, no client names, no internal hostnames, no more than a few lines of code),
and the workflow names it by a label I choose instead of its real name. Security research gets
no entry at all until the fix ships, the same rule as everywhere else on this site.

## What could still go wrong

The weak spot is editing in two places. If I fix a typo in a note here, the source repository's
copy still has the old text, and the next sync would quietly put it back. The skill copies the
version from here before it edits anything, and the pull request lists every file that already
existed so I can check the diff. It's a review step rather than a guarantee, and I'll find out
how well it holds up as the first few projects start logging.

This repository uses the same skill on itself, without the round trip: a change to how the site
works now comes with its note in the same pull request. This is the first one.
