---
title: Magic Beard Creative
description: The studio site for Magic Beard Creative. A static Astro site that works with JavaScript off and only deploys once every check passes.
status: active
started: 2026-12-11
stack: [Astro, TypeScript, PHP, GitHub Actions, DreamHost]
demo: https://www.magicbeardcreative.com
updated: 2026-12-19
---

## The problem

Magic Beard Creative is my studio for websites, custom development, photography and tech consulting. The old site was a single page. The new one needed a page for each service, a way to get in touch that suits how different people like to reach out, and the same standards I'd hold a client's site to.

It also had to run on DreamHost shared hosting. That means no Node server and no build step on the host, only files and a little PHP.

## The approach

- **Static Astro, self-hosted.** Fonts, images and scripts all come from the site's own domain. The one exception is Cloudflare Turnstile on the contact page.
- **Works with JavaScript off.** Every page, the menu, the "Let's chat" chooser and the contact form work without scripts. The chooser opens with the CSS `:target` selector, and JavaScript only adds focus handling on top.
- **One PHP script for the contact form.** It sends through Google Workspace SMTP. The form config lives outside the web root, so a deploy that replaces every file can't wipe it.
- **Deploys wait for CI.** Merging to main runs the full CI workflow first, and the deploy job only starts if every job passes. CI runs `npm audit`, the Astro build, a link and budget check on the built pages, axe on every page in light and dark mode with JavaScript on and off, an SEO check, and Lighthouse on seven pages. Lighthouse fails below 100 for accessibility, best practices and SEO, and below 90 for performance.
- **Written rules for AI agents.** An AGENTS.md file holds the hard rules (voice, no invented facts, self-hosting, JavaScript off, reduced motion), and project skills cover copy, design, SEO, accessibility, performance, security and deploys. Read-only review agents score copy and audit SEO before changes ship.

The first release went live on 2026-12-14 with 13 pages: home, four service pages, about, contact, privacy, accessibility and a security disclosure policy.

## What went wrong

The launch looped on redirects at both the bare domain and www. I had added HTTPS and www redirects to the site's `.htaccess`, but DreamHost already applies its own above the deploy folder. Together they sent every request around in a loop. Removing mine fixed it in the same hour, and the rule against adding them back is now written down.

The CI gate held its very first deploy. Lighthouse scored the home page 0.89 for performance against a 0.9 threshold. The cause was layout shift of 0.18: the headings reflowed when the web fonts arrived after the first paint. I was only preloading one of the four fonts used above the fold. Preloading all four brought layout shift to 0 on every run, and the shift check became a hard failure so it can't creep back.

Shared GitHub runners then failed a good build at 0.82, with one run taking 21 seconds against about 8 for the others. The same build scored 0.99 locally. Performance is now judged on the best of three runs. A real slowdown still fails all three, so it's still caught.

Spam got through the contact form, which is its own note below.
