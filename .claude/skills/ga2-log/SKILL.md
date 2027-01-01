---
name: ga2-log
description: Keep ga2.io up to date with this repo's work by creating or updating its project page and notes for gregtew/ga2-io. Use after finishing a feature, fix, decision or milestone, or to set up ga2.io logging.
---

# Log this repository's work to ga2.io

ga2.io is Greg Tew's site for projects, build notes and security write-ups. It
is an Astro site in the public repository `gregtew/ga2-io`, built from Markdown
in `src/content/`. This skill keeps a repository's entries there current:
one project page per repository, plus notes for the work worth telling someone
about. Entries reach ga2.io as a PR to the `release` branch of
`gregtew/ga2-io`. Greg merges it, and it goes live with the next release, when
`release` is merged into `main`.

Run it at the end of a task, without being asked, when the task was worth an
entry (step 2). Don't ask Greg whether to log something: write it, deliver it,
and tell him in one line. The PR is where he reviews it.

## 1. Find out where you are

- **Inside `gregtew/ga2-io` itself** (`src/content.config.ts` exists and
  `package.json` has `"name": "ga2-io"`): entries go straight into
  `src/content/`, in the same branch and PR as the work. The project is
  `ga2-io`. Follow `.claude/skills/write-entry/SKILL.md` for the format and
  checks, then skip to step 6.
- **Another repository with `ga2/ga2.json`:** it is set up. Read `ga2.json` and
  go to step 2.
- **Another repository without it:** set it up first (step 7), then go on.

`ga2/` mirrors ga2-io's layout, so `ga2/src/content/notes/foo.md` becomes
`src/content/notes/foo.md` there. It is this repository's copy of the entries
it owns, and the source of truth for them. `ga2/ga2.json` holds:

```json
{
  "label": "living-archive",
  "project": "living-archive",
  "notePrefix": "living-archive-",
  "private": false
}
```

- `label`: names the sync branch `ga2-sync/<label>`. Lowercase and hyphens.
- `project`: the file name (without `.md`) of this repository's project page.
- `notePrefix`: starts the file name of every note from this repository.
- `private`: true for a private or client repository (see step 4).

## 2. Decide whether there is an entry

Write one when the task:

- shipped a feature or a visible change,
- fixed a bug that took real digging,
- chose between options (framework, architecture, data model, hosting),
- launched, paused, archived or otherwise changed the project's status,
- failed or was undone, and taught something.

Skip routine work: dependency bumps, typos, formatting, small refactors,
config churn. When unsure, update the project page instead of adding a note.

At most one new note per task. If a note from this repository isn't on
ga2-io's main branch yet (it isn't live) and covers the same
thread of work, extend that note instead of starting another.

## 3. Get the current state from ga2-io

The house rules and schema change, so read them from ga2-io's `release`
branch each time: it has everything on `main` plus the entries waiting for the
next release.

```sh
base=https://raw.githubusercontent.com/gregtew/ga2-io/release
curl -fsSL "$base/src/content.config.ts"                  # front matter schema
curl -fsSL "$base/.claude/skills/write-entry/SKILL.md"     # format, voice and checks
curl -fsSL "$base/.claude/skills/unslop/SKILL.md"          # prose rules
```

List what already exists, to find this repository's entries and reuse tags:

```sh
gh api 'repos/gregtew/ga2-io/contents/src/content/notes?ref=release' --jq '.[].name'
gh api 'repos/gregtew/ga2-io/contents/src/content/projects?ref=release' --jq '.[].name'
```

(Without `gh`, use `curl -fsSL https://api.github.com/repos/gregtew/ga2-io/contents/src/content/notes?ref=release`,
or the GitHub MCP server's file tools.)

Before you edit an entry that exists on ga2-io's `release`, copy that version over
the one in `ga2/` first. Greg sometimes edits entries on the site directly, and
the sync would undo those edits otherwise.

If the network is blocked, use the fallback rules in step 5 and say in your
reply that you couldn't check the latest rules.

## 4. Write or update

**Identity.** An entry is its file path. The file name is the URL, so it never
changes once the entry is on ga2-io main. Never delete or rename an entry: ask
Greg instead (a move needs a 301 redirect in ga2-io).

**The project page** is `ga2/src/content/projects/<project>.md`. Create it on
the first run, with the sections "The problem", "The approach" and "What went
wrong". On later runs, keep it current: `status`, `stack`, `description`,
`demo`, the body, and `updated: <today>` whenever you change it. Notes that
name the project are listed on its page automatically, so don't add links to
them by hand.

**Notes** are `ga2/src/content/notes/<notePrefix><topic>.md`, with
`project: <project>` in the front matter. Pick `kind`: `build-log` for most
work, `til` for one small lesson, `write-up` for a longer explanation.

**Updating a note:**

- Not on ga2-io main yet: edit it freely.
- Already on main: fix facts in place and set `updated: <today>`. Don't rewrite
  what a published note said happened. New developments go in a new note, and
  the project page carries the current state.

**Tags** name the skills the work needed (`webdev`, `architecture`,
`performance`, `testing`), never generic labels like `meta`. Reuse existing
tags first.

**Voice.** Write as Greg, in the first person: plain words, specific numbers,
short paragraphs, and what went wrong left in. Base every claim on what you
saw in this repository and session. Don't invent results, numbers or dates.

**Private and client repositories.** ga2-io is public, and so is every PR and
draft in it. With `"private": true`: no `repo` link, no client or employer
names, no internal hostnames, URLs or paths, no code longer than a few
illustrative lines, and nothing about unreleased plans. Write about the
technique, not the client. In any repository, never include secrets, tokens,
keys, credentials or anyone's personal data.

**Security work.** Never write up a vulnerability before the fix has shipped or
the disclosure window has passed, and never a CTF before the event closes, not
even as a draft. If the task was security research, tell Greg instead of
writing an entry.

## 5. Fallback rules

Use these only when you couldn't read ga2-io's own rules in step 3.

```yaml
# Note
title: Under 70 characters
description: One sentence, under 160 characters.
published: 2026-12-15
kind: build-log          # build-log, write-up, ctf, review, til
tags: [webdev, architecture]
project: my-project      # optional: a file name in src/content/projects
# optional: updated, draft: true, canonical (full URL, only if the post lives elsewhere)
```

```yaml
# Project
title: Under 70 characters
description: One sentence, under 160 characters.
status: active           # active, maintained, archived, idea
started: 2026-12-10
stack: [SvelteKit, TypeScript]
repo: https://github.com/gregtew/example   # leave out for private repositories
# optional: demo, featured, updated, draft: true
```

- Body headings start at `##`, in sentence case. The layout prints the `h1`.
- Internal links end in a slash: `/notes/going-javascript-free/`.
- Every code fence names a language.
- No em dashes. No raw HTML, `style` or `on*` attributes, scripts or embeds.
- Tables use plain `| --- |` separators. Column alignment (`| ---: |`) renders
  inline styles, which ga2.io's CSP blocks.
- Images sit next to the entry and are linked relatively. Never hotlink.

## 6. Deliver

Check the entries before you send them: front matter matches the schema,
title and description lengths, `project` names a project that exists on
ga2-io or in this change, and nothing from step 4's privacy rules slipped in.

**Inside ga2-io:** commit the entry with the work, then run `npm run build`
and `npm run test:a11y` as usual. Done.

**In another repository**, commit `ga2/` with the work in the same branch.
Then send it to ga2-io the first way that works:

1. **A direct PR**, when this session can write to `gregtew/ga2-io` (the
   GitHub MCP server, `gh` signed in as Greg, a local clone, or ga2-io attached
   to a cloud session). Use the branch `ga2-sync/<label>`:
   - If it exists, start from it. Otherwise start from `release`.
   - Copy every file under `ga2/src/content/` to the same path under
     `src/content/`. Don't touch anything else, and never delete. Only
     `notes/`, `projects/` and `security/` can be synced: CI fails a sync PR
     that changes anything else.
   - Commit with the subject `Sync entries from <label>`, push, and open a PR
     against `release`, never `main`, titled the same, or update the open
     one. Say in the body which repository the entries came from (for a private
     one, just the label).
2. **The sync workflow**, when this repository has
   `.github/workflows/ga2-sync.yml`. It opens or updates the same PR when
   `ga2/` changes on `main`, so after the work merges there's nothing to do.
3. **Neither:** the entries wait in `ga2/`. Tell Greg they're ready and that
   the workflow (step 7) would send them.

The workflow rebuilds `ga2-sync/<label>` from `release` plus `ga2/` each time,
which is why `ga2/` has to hold every change, including ones made directly.

## 7. Set up a repository

Do this once per repository, in the same branch as the current work.

1. Ask Greg one question only if you can't tell from the repository: is this
   private or client work? (A private GitHub repository counts as private.)
2. Create `ga2/ga2.json` (step 1). Base `project` on the repository name, and
   check it isn't taken by another project on ga2-io. If ga2-io already has a
   project page for this repository (its `repo` matches, or its title does),
   use that file name and copy its page and notes into `ga2/` from `release`.
3. Add the snippet from
   `https://raw.githubusercontent.com/gregtew/ga2-io/main/.claude/skills/ga2-log/templates/CLAUDE-snippet.md`
   to the repository's `CLAUDE.md` (or `AGENTS.md` if that is what it uses).
4. Copy this skill into `.claude/skills/ga2-log/SKILL.md`, from
   `https://raw.githubusercontent.com/gregtew/ga2-io/main/.claude/skills/ga2-log/SKILL.md`,
   so cloud sessions have it too.
5. If the repository is on GitHub, add the workflow: fetch
   `https://raw.githubusercontent.com/gregtew/ga2-io/main/.claude/skills/ga2-log/templates/ga2-sync.yml`
   into `.github/workflows/ga2-sync.yml`, and replace `GA2_IO_SHA` with the
   current commit of ga2-io main
   (`gh api repos/gregtew/ga2-io/commits/main --jq .sha`). Change `branches`
   if the default branch isn't `main`.
6. Write the first entry: the project page, plus a note if this task earned one.
7. Tell Greg the one step only he can do, if the workflow is new: add the
   repository secret `GA2_SYNC_TOKEN` (Settings, Secrets and variables,
   Actions), using his fine-grained token for ga2-io. The token is described in
   ga2-io's README, under "Logging work from other repositories".
