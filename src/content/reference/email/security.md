---
title: Email security
description: SPF, DKIM, DMARC, MTA-STS and encrypted mail explained, with copyable records and a safe order to roll them out in.
reviewed: 2026-12-20
order: 1
tags: [email, security, dns]
tldr:
  - SPF says which servers may send for a domain, DKIM signs each message, and DMARC ties both to the From address people see.
  - Roll DMARC out with p=none and reports, fix every legitimate sender, then move to quarantine and reject.
  - MTA-STS and TLS-RPT stop a network attacker from quietly downgrading delivery to your domain to plain text.
  - A domain that sends no mail should publish records that say so, or anyone can spoof it.
  - All of this authenticates domains in transit; only OpenPGP or S/MIME keeps a message's content private end to end.
terms:
  - term: SPF (Sender Policy Framework)
    definition: A TXT record listing the servers allowed to send with the domain as the envelope sender.
  - term: DKIM (DomainKeys Identified Mail)
    definition: A signature over the message's headers and body, checked against a public key the signing domain publishes in DNS.
  - term: DMARC
    definition: A policy at _dmarc.<domain> that requires SPF or DKIM to pass for the From domain, says what to do when neither does, and asks for reports.
  - term: Alignment
    definition: Whether the domain SPF or DKIM checked matches the From domain. Relaxed alignment accepts a subdomain; strict needs an exact match.
  - term: MTA-STS
    definition: A policy, published in DNS and over HTTPS, telling senders to deliver to your domain only over verified TLS.
  - term: TLS-RPT
    definition: A TXT record asking senders to email you daily reports of TLS failures when delivering to you.
  - term: ARC
    definition: Signatures a forwarder or mailing list adds to record the authentication results it saw before it changed the message.
  - term: WKD (Web Key Directory)
    definition: A way to publish an OpenPGP key on the domain's own website, so mail apps can find it from the address alone.
---

## How the checks fit together

A receiving server runs three checks on every message:

1. **SPF:** Is the connecting server's IP address listed in the SPF record of the envelope
   sender's domain?
2. **DKIM:** Does the `DKIM-Signature:` header verify against the public key at
   `<s>._domainkey.<d>`? There can be several signatures from different domains.
3. **DMARC:** Did SPF or DKIM pass for a domain that aligns with the `From:` domain? If not, apply
   the domain's policy: `none` (deliver as usual), `quarantine` (spam folder) or `reject`.

DMARC needs only one aligned pass. That matters because forwarding breaks SPF (the forwarder's IP
isn't in your record) but usually leaves DKIM intact, and mailing lists that edit the subject or
add a footer break DKIM but may add ARC. A domain that signs all its mail with DKIM survives both
better than one that relies on SPF.

## SPF

```text
example.com. TXT "v=spf1 include:_spf.mail-provider.example include:mailer.example -all"
```

- **One record per domain.** Merge every sender into it.
- **Ten lookups at most.** Each `include`, `a`, `mx`, `exists` and `redirect` costs a DNS
  lookup, including the ones inside an include. Past ten, SPF returns `permerror` and fails.
  Avoid `ptr`.
- **End with `-all` or `~all`.** `-all` (fail) is the clear statement; `~all` (softfail) is
  common while you're still finding senders. Under DMARC enforcement the difference matters
  little, because DMARC decides. Never use `+all`.
- SPF checks the envelope sender, not the `From:` line, so on its own it doesn't stop spoofing
  of the address people see.

## DKIM

```text
sel1._domainkey.example.com. TXT "v=DKIM1; k=rsa; p=MIIBIjANBgkqhkiG9w0BAQEFAAOCAQ8AMIIBCgKCAQEA..."
```

- Your mail provider generates the key and gives you the record. Each sending service gets its
  own selector, so you can rotate or remove one without touching the others.
- Use RSA keys of 2048 bits; 1024-bit keys are too weak to trust. Ed25519 DKIM keys exist, but not every receiver checks them yet, so if you add one,
  sign with RSA as well.
- Rotate keys on a schedule (once or twice a year is common): publish the new selector, switch
  signing to it, then empty the old record's `p=` value once mail signed with it has aged out.
- The signing domain (`d=`) must align with `From:` for DKIM to count toward DMARC. A service
  that signs as its own domain passes DKIM but not DMARC for yours.

## DMARC

```text
_dmarc.example.com. TXT "v=DMARC1; p=reject; rua=mailto:dmarc-reports@example.com; adkim=r; aspf=r"
```

| Tag | Meaning |
| --- | --- |
| `p` | Policy for the domain: `none`, `quarantine` or `reject` |
| `sp` | Policy for subdomains, if it differs from `p` |
| `rua` | Where to send daily aggregate reports (XML, one per receiver) |
| `ruf` | Where to send per-message failure reports. Few receivers send them, and they can hold personal data. |
| `adkim`, `aspf` | Alignment for DKIM and SPF: `r` relaxed (default) or `s` strict |

### A safe rollout

1. Publish `p=none` with an `rua` address. Nothing is blocked yet; you start getting reports.
2. Read the reports for two to four weeks. Each row is a sending IP with its SPF, DKIM and
   alignment results. Find every legitimate sender that fails and fix it (add it to SPF, or set
   up DKIM signing with your domain).
3. Move to `p=quarantine`, watch the reports for another couple of weeks, then `p=reject`.

Aggregate reports are XML files, compressed. A report viewer makes them readable; several
services parse them for free at low volume.

### Reports to another domain

If `rua` points at a mailbox on a different domain, that domain has to agree to receive them, or
receivers won't send the reports. The receiving domain publishes a record named after the
domain being reported on:

```text
example.com._report._dmarc.reports.example.net. TXT "v=DMARC1"
```

### Bulk senders

Since 2024, Gmail and Yahoo have required anyone sending more than about 5,000 messages a day to
their users to have SPF, DKIM and a DMARC record (at least `p=none`) with an aligned pass, plus
one-click unsubscribe and a low spam-complaint rate. Outlook.com added similar rules in 2025.
Even small senders get better delivery with all three in place.

## Encryption in transit

SMTP between servers uses `STARTTLS` opportunistically: if the receiving server doesn't offer
TLS, or an attacker on the network strips the offer, the sender delivers in plain text. Senders
also rarely check the certificate. Two standards fix that:

- **MTA-STS** tells senders to require TLS with a valid certificate for your MX hosts. It needs a
  TXT record and a policy file served over HTTPS at a fixed address.
- **DANE** pins your MX certificates in DNS with TLSA records. It's stronger, but needs DNSSEC,
  which many DNS hosts don't offer.

Pair either with **TLS-RPT** to hear about failures.

```text
_mta-sts.example.com.   TXT "v=STSv1; id=20261220"
_smtp._tls.example.com. TXT "v=TLSRPTv1; rua=mailto:tls-reports@example.com"
```

The policy file, served at `https://mta-sts.example.com/.well-known/mta-sts.txt`:

```text
version: STSv1
mode: testing
mx: mx1.mail-provider.example
mx: mx2.mail-provider.example
max_age: 604800
```

Start in `testing` mode, which only reports, then switch to `enforce`. Change `id` in the TXT
record whenever the file changes, so senders fetch it again.

## Domains that send no mail

Every domain you own can be spoofed, including parked ones. A domain that neither sends nor
receives mail should publish:

```text
example.org.                 MX   0 .
example.org.                 TXT  "v=spf1 -all"
_dmarc.example.org.          TXT  "v=DMARC1; p=reject"
*._domainkey.example.org.    TXT  "v=DKIM1; p="
```

The null MX (`0 .`) says the domain accepts no mail, `-all` lists no senders, `p=reject` tells
receivers to drop anything claiming to be from it, and the empty DKIM key revokes any selector.

## End-to-end encryption

Everything above protects the path between servers. Your provider, and the recipient's, still
store the message in readable form. To keep the content private from them, encrypt it before it
leaves your computer:

- **OpenPGP** uses key pairs you make yourself. Publish the public key (on your site, through
  WKD, or on a key server) along with its fingerprint so people can check it. Thunderbird has
  it built in; GnuPG works everywhere else.
- **S/MIME** uses certificates from a certificate authority. Outlook and Apple Mail support it,
  and it's common inside companies.

Neither encrypts the subject line or the list of recipients in most apps, and both lose the
privacy if the private key is stored somewhere it can be copied.

## Commands and records

Check a domain's records:

```sh
dig +short TXT example.com | grep spf1
dig +short TXT _dmarc.example.com
dig +short TXT _mta-sts.example.com
curl -s https://mta-sts.example.com/.well-known/mta-sts.txt
```

```powershell
(Resolve-DnsName example.com -Type TXT).Strings | Select-String spf1
(Resolve-DnsName _dmarc.example.com -Type TXT).Strings
(Resolve-DnsName _mta-sts.example.com -Type TXT).Strings
Invoke-RestMethod https://mta-sts.example.com/.well-known/mta-sts.txt
```

Look up an OpenPGP key through WKD, and show a key's fingerprint:

```sh
gpg --locate-keys --auto-key-locate clear,wkd security@example.com
gpg --fingerprint security@example.com
```

To test the whole setup, send a message from the domain to a Gmail address and open "Show
original": the summary at the top shows SPF, DKIM and DMARC as `PASS` or `FAIL`.

## Common mistakes

- **Jumping to `p=reject`.** Without a few weeks of reports, the first casualty is often your
  own invoices or password resets.
- **Over ten SPF lookups.** Adding one more `include:` quietly breaks SPF for everything.
- **A service that signs as itself.** Passing DKIM for the vendor's domain doesn't help yours.
  Set up custom DKIM so it signs as you.
- **Forgetting subdomains.** `sp` inherits `p` unless you set it, and spoofers like subdomains
  nobody watches.
- **Reports sent to another domain without its authorization record.** Receivers drop them,
  and you think everything is clean.
- **MTA-STS in `enforce` with a wrong `mx:` line.** Senders that honor it stop delivering to you.
  Run in `testing` until TLS-RPT reports are clean.

## How AI changes this

The records on this page matter more now, not less. When an AI model writes a convincing message
from your CEO in seconds, a DMARC `reject` policy on the real domain is what keeps that message
from arriving with the real address in `From:`, which leaves attackers with look-alike domains
that filters and people can catch. Attackers also use AI to find gaps at scale, such as domains
with no DMARC record or an SPF record past its lookup limit, so a parked domain without "no mail"
records gets found faster. On defense, AI helps read DMARC reports and spot the one sending
service you forgot. More in [AI](/reference/ai/).
