---
title: Publishing an optional PGP key on a static site
description: The studio email now has an OpenPGP key that mail apps find on their own through Web Key Directory. Nobody has to use it, and plain email still works.
published: 2026-12-20
kind: build-log
tags: [webdev, security, astro]
project: magic-beard-creative
---

## Why bother

Magic Beard Creative offers security work, so I wanted a way for people to send encrypted mail. I didn't want anyone to need it. Plain email stays the default, and the key is there for the people who already use PGP.

## Where the key shows up

Web Key Directory lets a mail app find a key from the address alone. For hello@ the app asks for a file under `/.well-known/openpgpkey/hu/`, named after a hash of "hello". It's a static file, so it works on shared hosting with no server code and no JavaScript. Thunderbird, Proton Mail and Mailvelope all look there.

The site also lists the key three more ways. security.txt has an `Encryption:` line. The security policy page shows the fingerprint and a download link. The contact page has one short "PGP key" link after the email address.

## One copy of the key

The repository holds the armored public key once. A build hook decodes it into the binary file WKD serves, and the security page reads the fingerprint from the same file at build time, so the two can't drift apart. Delete the key file and every PGP link disappears from the site. The link check fails the build if the key is there but the WKD file or the fingerprint is missing.

The first build dropped the fingerprint without an error. The page read the key relative to its own module, and Astro moves bundled modules, so the file looked missing. Reading it from the project root fixed it, and the new check would have caught it.

## The inbox side

The address is a Google Group, and Gmail can't read PGP. I read the occasional encrypted message in Thunderbird, which holds the private key. Everyone else in the group would see unreadable text, which is fine while it's just me.
