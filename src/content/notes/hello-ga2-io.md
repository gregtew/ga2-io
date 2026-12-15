---
title: Starting ga2.io
description: Why this site exists, what goes here, and the rules it follows.
published: 2026-12-11
kind: build-log
tags: [architecture, astro]
project: ga2-io
---

ga2.io is my technical notebook: projects, build logs, CTF solutions, tool reviews and short
things I learned. My personal writing lives on [gregtew.com](https://gregtew.com/), and advice for
small business owners lives on [Magic Beard Creative](https://magicbeardcreative.com/). Each post
has exactly one home.

## What to expect

- **Projects**, one page each: the problem, the approach, the stack, and what went wrong.
- **Notes** like this one. Short and frequent beats long and rare.
- **Security** write-ups, published only after a fix ships or the disclosure window passes.
- A **[Tools](/tools/)** page for the hardware and tools behind all of it.

## How it's built

It's an [Astro](https://astro.build/) site that ships no JavaScript at all, served as
static files with strict security headers. There are no cookies and no trackers. The details are
on the [project page](/projects/ga2-io/).
