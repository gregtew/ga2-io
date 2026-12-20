---
title: AI and technology
description: How AI is changing email, the software lifecycle and application security, and the new risks that AI features bring with them.
reviewed: 2026-12-20
order: 4
related: [email, sdlc, appsec]
tags: [ai, security]
tldr:
  - AI speeds up both attackers and defenders; the basics (authentication, review, least privilege) matter more, not less.
  - Code written with AI still needs the same review, tests and scanning as code written by hand.
  - Any app that lets a language model read untrusted text and take actions has a new attack surface, prompt injection.
terms:
  - term: LLM
    definition: Large language model, the kind of AI model behind chat assistants and coding tools.
  - term: Prompt injection
    definition: Hostile instructions hidden in text an AI model reads, such as an email or web page, that try to make it do something its user didn't ask for.
  - term: Agent
    definition: An AI model that can take actions through tools, such as sending email, running code or calling APIs, not just answer questions.
  - term: Hallucination
    definition: A confident answer from a model that is wrong or made up, such as a function or package that doesn't exist.
---

This primer is a first draft. Every other topic in Reference has a short "How AI changes this"
section that links here; this page collects the threads and will grow deeper pages of its own.

## By topic

- **[Email](/reference/email/):** fluent phishing at scale makes domain authentication (DMARC)
  the dependable signal, and AI assistants reading your inbox can be targeted through it.
- **[The SDLC](/reference/sdlc/):** code gets written faster, so review, testing and design become
  the bottleneck.
- **[Application security](/reference/appsec/):** AI helps find and fix flaws, helps attackers
  exploit them, and adds new ones, such as prompt injection and over-trusted agents.

## New risks from AI features

| Risk | Example | Defense |
| --- | --- | --- |
| Prompt injection | A web page tells a browsing assistant to send the user's data elsewhere | Treat model output as untrusted; limit what tools it can use |
| Excessive agency | An agent with delete rights deletes the wrong thing | Least privilege; a human approves actions that can't be undone |
| Made-up dependencies | A model suggests a package that doesn't exist, and an attacker registers that name | Check every new dependency before you install it |
| Data leakage | Secrets pasted into a prompt end up in logs or training data | Know where prompts go; keep secrets out |

## How AI changes this

This whole page is the answer. It's also the page most likely to go out of date, so check the
review date above.
