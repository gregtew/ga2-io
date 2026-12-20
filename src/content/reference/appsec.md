---
title: Application security
description: The common classes of application security flaws, the tools that find each one, and where those tools fit in the SDLC.
reviewed: 2026-12-20
order: 3
buildsOn: [sdlc]
related: [email, ai]
tags: [appsec, security]
tldr:
  - Application security (AppSec) is making the software itself resist attack, not just the network around it.
  - Most real flaws fall into a few classes, such as injection, broken access control and leaked secrets, and the OWASP Top 10 lists them.
  - No single tool finds everything; static analysis, dependency scanning, dynamic testing and human review each catch different things.
terms:
  - term: SAST
    definition: Static application security testing, which scans source code for risky patterns without running it.
  - term: DAST
    definition: Dynamic application security testing, which attacks a running app from the outside, the way an attacker would.
  - term: SCA
    definition: Software composition analysis, which checks your dependencies against databases of known vulnerabilities.
  - term: Threat model
    definition: A structured look at what you're building, what could go wrong, and what you'll do about it.
  - term: OWASP Top 10
    definition: A regularly updated list of the most common and serious web application risks, from the Open Worldwide Application Security Project.
---

This primer is a first draft. It maps the ground; deeper pages on threat modeling, the OWASP Top
10 and security testing will follow.

## Tools by phase

| Phase | Tool or practice | Finds |
| --- | --- | --- |
| Design | Threat modeling | Flaws in the design itself, before any code exists |
| Build | SAST, code review | Injection, unsafe functions, missing checks |
| Build | SCA, lockfiles | Known-vulnerable or malicious dependencies |
| Build | Secret scanning | Keys and passwords committed to the repository |
| Test | DAST, fuzzing | Problems that only show up in a running app |
| Operate | Security headers, WAF, logging | Attacks in progress, and evidence afterward |

The [SDLC](/reference/sdlc/) primer covers the phases themselves.

## Common mistakes

- **Treating a clean scan as secure.** Scanners miss logic flaws, such as a user reading another
  user's data by changing an ID in the URL.
- **Ignoring dependencies.** Most of the code in a modern app came from somebody else.

## How AI changes this

AI finds vulnerabilities faster on both sides: attackers use it to scan and write exploits, and
defenders use it to review code and triage findings. AI features also bring new flaws of their
own, such as prompt injection. More in [AI](/reference/ai/).
