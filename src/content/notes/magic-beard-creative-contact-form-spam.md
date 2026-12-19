---
title: Closing the gap that let spam through a contact form
description: Bots skipped JavaScript, sent no Turnstile token, and the form mailed their notes anyway. Now every note needs a spam check.
published: 2026-12-19
kind: build-log
tags: [webdev, php, security, testing]
project: magic-beard-creative
---

## The gap

The Magic Beard Creative contact form uses Cloudflare Turnstile. Spam still reached the inbox. The PHP script only verified Turnstile when the form sent a token. A bot that doesn't run JavaScript never gets a token, so it sent none, and the script mailed the note with "(no spam check)" in the subject.

That rule existed for a good reason. The site has to work with JavaScript off, and Turnstile needs JavaScript. The bots were using the same path as people who browse without scripts.

## Every note needs a check now

A note goes out only if it has a valid Turnstile token or a correct answer to a one-word question about the studio. Without a token, a note with more than two links is refused too. Anything that fails goes to a problem page and is logged.

The question sits in a `noscript` block, so people with JavaScript off can still send a note. It also appears when Turnstile can't load: when a content blocker stops the script, when the widget reports an error, or when no token arrives after 15 seconds. The page's own script now loads Turnstile, from the same URL as before, so it can catch a load failure. The CSP didn't change.

If someone presses Send before the token arrives, the form stays put and asks them to try again in a few seconds.

## Fail closed

If the Turnstile secret is missing from the server config, the script refuses every note. Before, a missing secret meant every note went out unchecked, which is the wrong way to fail.

## Testing it

I ran the PHP script against a mock Turnstile endpoint:

| Case | Result |
| --- | --- |
| No token, no answer | Refused |
| Correct answer with odd case and a full stop, no token | Sent |
| Bad token | Refused |
| Good token | Sent |
| More than two links, no token | Refused |
| Empty secret | Refused |

Browser tests on a build with a real site key covered the rest. With JavaScript off, only the question shows. With Turnstile blocked, the fallback question shows. With a delayed token, an early Send is held and a later one posts the token.

The email subject now starts with "Website Inquiry:", and notes sent without Turnstile say "(checked without JavaScript)" instead of "(no spam check)".
