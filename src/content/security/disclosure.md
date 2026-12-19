---
title: Vulnerability disclosure policy
description: How to report a security problem in ga2.io, gregtew.com, magicbeardcreative.com or my projects, and what I promise in return.
published: 2026-12-11
updated: 2026-12-19
kind: policy
---

If you find a security problem in anything I run, I want to hear about it. This policy covers
**ga2.io** and its subdomains, **gregtew.com**, **magicbeardcreative.com**, and the public
repositories under [github.com/gregtew](https://github.com/gregtew).

## How to report

Report privately through
[GitHub private vulnerability reporting](https://github.com/gregtew/ga2-io/security/advisories/new).
Please include what you found, where, and the steps to reproduce it. A proof of concept helps.

If you'd rather use email, write to [security@ga2.io](mailto:security@ga2.io) and encrypt it with
my [OpenPGP key](/pgp.asc). Its fingerprint is
`4D9F 01D7 F4AD EAE1 351A 62A9 AC01 B922 5314 9B9B`.

Please don't open a public issue for a security problem.

## What I promise

- I'll acknowledge your report within 5 working days.
- I'll keep you updated while I fix it, and tell you when it's fixed.
- I'll credit you when the fix is public, if you'd like to be credited.
- I won't take legal action against good-faith research that follows this policy.

## What's in bounds

Test only against accounts and data you own. Please don't:

- access, change or delete other people's data;
- run denial-of-service tests, spam the contact forms, or use automated scanners at volume;
- try social engineering or physical attacks;
- test the live demos on `*.ga2.io` in ways that affect other visitors.

This is a personal project, so there's no bug bounty, but I'm grateful for every report.

The machine-readable version of this policy is at
[/.well-known/security.txt](/.well-known/security.txt).
