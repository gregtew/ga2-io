---
title: The SDLC
description: The software development lifecycle in one page, from planning to running in production, and where security belongs in each phase.
reviewed: 2026-12-20
order: 2
related: [appsec, ai]
tags: [sdlc, architecture]
tldr:
  - The SDLC is the loop every change goes through, from idea to production and back.
  - Most teams run it in small, fast iterations, and CI/CD automates the build, test and release steps.
  - Fixing a design flaw costs less the earlier you find it, so security and testing work best spread across every phase.
terms:
  - term: SDLC
    definition: Software development lifecycle, the phases a change goes through, from planning to running in production.
  - term: CI/CD
    definition: Continuous integration (every change is built and tested automatically) and continuous delivery or deployment (passing changes ship automatically).
  - term: Shift left
    definition: Moving testing and security checks earlier in the lifecycle, where problems are cheaper to fix.
  - term: Definition of done
    definition: The checks a change must pass before a team calls it finished.
---

This primer is a first draft. It names the phases and the questions to ask in each; deeper pages
on each phase will follow.

## The phases

| Phase | Question it answers | Security work |
| --- | --- | --- |
| Plan | What problem are we solving, and for whom? | Abuse cases, data classification |
| Design | How will it work? | Threat modeling, picking safe defaults |
| Build | Does the code do what we designed? | Code review, secure coding standards, dependency choices |
| Test | Does it work, and does it fail safely? | Static and dynamic analysis, security tests |
| Release | Can we ship it without breaking things? | Signed builds, protected branches, secrets kept out of logs |
| Operate | Is it healthy in production? | Monitoring, patching, incident response |

The phases repeat. Waterfall runs each once for the whole project; agile and DevOps teams run all
of them for every small change, often several times a day.

## Common mistakes

- **Security as a final gate.** A review the week before launch finds design flaws too late to
  fix cheaply.
- **Automating the build but not the checks.** CI that only compiles gives fast feedback on the
  wrong things.

## How AI changes this

AI coding assistants speed up the build phase most, which moves the bottleneck to design, review
and testing. More code, written faster, needs stronger automated checks around it. More in
[AI](/reference/ai/).
