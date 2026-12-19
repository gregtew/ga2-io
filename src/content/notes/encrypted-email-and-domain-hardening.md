---
title: Encrypted email and a domain security audit
description: How ga2.io publishes an OpenPGP key from one file at build time, and the checklist I made to lock down my domains.
published: 2026-12-19
updated: 2026-12-19
kind: build-log
tags: [security, dns, email, astro, webdev]
project: ga2-io
---

ga2.io launched with a security checklist in its README: registrar lock, CAA, mail records and
the rest of the work that happens outside the code. With the site live, it was time to work
through it, and to widen it. I run three domains now, so the plan had to cover all of them, and I
wanted a way for people to send me encrypted email.

## Widening the checklist

I checked DNS, the registrar and GitHub for ga2.io, gregtew.com and magicbeardcreative.com against
the launch checklist, then grew it into an ordered plan for all three domains, most urgent first.
Almost all of it happens in account settings and DNS panels rather than in code: CAA records so only
Let's Encrypt can issue certificates, records that tell mail servers a domain sends no mail,
auto-renewal, branch rules on `main`, and passkeys everywhere. I'll write up the details once the
fixes are in.

One thing I can't fix where I am: DreamHost's nameservers don't support DNSSEC. Signing the zones
means moving DNS to another host, which I've put off for now.

## Publishing the key

Encrypted email uses OpenPGP. I make a key pair on my PC, publish the public half, and senders
encrypt to it. Only the private half, which stays on my PC, can read the result. The mailbox
is on gregtew.com, so all my mail ends up in one place. The key itself is for `security@ga2.io`,
a forward into that mailbox, so the address on this site matches its domain and the key doesn't
publish my everyday address. Forwarding doesn't
weaken anything: the message is encrypted before it leaves the sender and stays that way until
my PC opens it.

I didn't want to paste a fingerprint into three places and hope they matched. So the site takes one
file, `src/pgp/public-key.asc`, and works out everything else at build time. `src/lib/pgp.ts`
strips the ASCII armor, walks the OpenPGP packets, and computes the fingerprint and the email
addresses from the key itself. With that it builds:

- `/pgp.asc`, the key itself;
- a [Web Key Directory](https://wiki.gnupg.org/WKD) entry at `/.well-known/openpgpkey/hu/<hash>`
  for any ga2.io address on the key, so Thunderbird and GnuPG can find it from the address alone;
- `Contact:` and `Encryption:` lines in `security.txt`;
- a section on `/security/` with the address and fingerprint.

With no key file, none of it is built. The key is now in place: an Ed25519 key for
`security@ga2.io`, fingerprint `4D9F 01D7 F4AD EAE1 351A 62A9 AC01 B922 5314 9B9B`.

The WKD path is the SHA-1 of the address's local part, written in z-base-32, an encoding I'd never
met before. I tested the build against a throwaway key and compared it with GnuPG's own output:
the fingerprint, the hash and the binary key all matched byte for byte.

## Guarding against the worst mistake

The worst thing this feature could do is publish a private key. The build now fails if the file
has a private key armor header or any secret-key packet in it, and `.gitignore` ignores everything
in `src/pgp/` except `public-key.asc`. I checked both failure paths with the throwaway key,
including one with a public-key header pasted over the private key.

Another trap showed up the next morning. Thunderbird warned, on importing the secret key, that
it "advertises an unsupported feature". GnuPG 2.4 marks new keys as accepting OCB, an encryption
mode from the LibrePGP side of the OpenPGP split that Thunderbird can't decrypt. A sender using
GnuPG could have picked it and sent me mail I couldn't read. `setpref` without the AEAD entries
removed that, and the fingerprint stayed the same, so only the published copy of the key changed.
Thunderbird still shows the warning, for a second flag that says the key understands LibrePGP's
v5 key format. Neither `--rfc4880` nor `setpref` clears it in GnuPG 2.4 or 2.5, as far as I could
find. It only matters if someone sends me a v5 key, which doesn't affect reading encrypted mail,
so I've left it.

One Windows trap made it into the instructions: in Windows PowerShell 5, `gpg --export > file`
writes UTF-16, which isn't valid armor. `gpg --output` avoids it.
