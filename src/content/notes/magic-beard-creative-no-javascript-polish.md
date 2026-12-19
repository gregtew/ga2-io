---
title: Making a no-JavaScript site hold up under NoScript
description: The site's no-JS fallbacks never ran under NoScript, because the browser still said scripting was on. A one-line flag fixed it, and the scroll story became clickable.
published: 2026-12-19
kind: build-log
tags: [webdev, accessibility, css, progressive-enhancement]
project: magic-beard-creative
---

## The fallbacks that never ran

The Magic Beard Creative site has to work with JavaScript off. Its fallbacks leaned on two browser features: `noscript` blocks and the `@media (scripting: none)` query. In Chrome with JavaScript switched off, both worked, and the pages matched the JavaScript version closely.

I browse with the NoScript extension in Zen, a Firefox-based browser. There the spam question on the contact form was missing. NoScript stops scripts from loading, but the browser still reports scripting as on, so the media query never matches. The `noscript` block didn't show either.

## One flag instead of two guesses

A three-line script in the page head now adds a `js` class to the `html` element before the page paints. CSS uses `html.js` and `html:not(.js)` instead of the media query. If the script is blocked, for whatever reason, the page gets the no-JS version. It has to be a file, not inline, because the CSP allows only scripts from the site's own domain.

The spam question is now plain HTML. CSS hides it only when the flag is set, and the form's script switches it back on if Turnstile can't load.

## Email links

Email addresses used to be put together by a script. Without JavaScript, people saw "hello at ... dot com" and a link that went to the contact page. Now they are real `mailto:` links, written as HTML character references that alternate decimal and hex. They work everywhere and the address doesn't appear as plain text in the page source. That gives up some of the protection the script had. The inbox has its own spam filter, so I took the better experience.

## A scroll story you can click

Two sections tell a four-step story as you scroll, with a picture that changes each step. Without JavaScript, a CSS scroll-timeline version ran, but only in Chrome. Firefox showed a frozen finished state.

Each step is now a radio button styled as a numbered step, and CSS uses `:has(:checked)` to pick the picture. You can click a step or use the arrow keys, with or without JavaScript. With JavaScript the scroll version still runs: scrolling checks the radios, and clicking a step scrolls to that point. I deleted the scroll-timeline version, about 60 lines of keyframes per section.

## Cards that act like links

On the About page, only the heading of each service card was a link. The heading link now stretches over the whole card. On hover or keyboard focus the card lifts and fills with ink from a clipped circle. With JavaScript the circle grows from where the pointer came in. With reduced motion the card only changes colour.

## Checks

The build, link and CSP checks, axe on 13 pages in 8 views each, and the SEO check all passed. I compared full-page screenshots with JavaScript on and off in Chromium. I couldn't run NoScript in Zen from where I worked, so that check was left for me to do by hand.
