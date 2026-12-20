---
title: Email
description: How email gets from one inbox to another, the DNS records that steer it, and the commands to check a domain's mail setup.
reviewed: 2026-12-20
order: 1
tldr:
  - Mail moves between servers over SMTP; your mail app sends with SMTP and reads with IMAP.
  - DNS decides where mail for a domain goes (MX) and which servers may send as it (SPF, DKIM, DMARC).
  - A message has two senders, the envelope sender and the From header, and only one of them is shown to people.
  - Plain SMTP has no built-in proof of who sent a message, which is why spoofing works and why the security records exist.
terms:
  - term: MUA (mail user agent)
    definition: The mail app you read and write in, such as Thunderbird, Outlook or a webmail page.
  - term: MSA (mail submission agent)
    definition: The server your app hands outgoing mail to, after you sign in, usually on port 587 or 465.
  - term: MTA (mail transfer agent)
    definition: A server that relays mail to other servers over SMTP on port 25.
  - term: MDA (mail delivery agent)
    definition: The part of the receiving server that files a message into a mailbox.
  - term: MX record
    definition: A DNS record that names the servers accepting mail for a domain, each with a priority (lower is tried first).
  - term: Envelope sender
    definition: The address given in the SMTP MAIL FROM command. Bounces go here, and SPF checks its domain. Also called Return-Path.
  - term: From header
    definition: The address your mail app displays. DMARC is what ties it back to a domain that passed SPF or DKIM.
---

## How a message travels

1. You write a message in your mail app (the MUA) and press Send.
2. The app signs in to your provider's submission server (the MSA) and hands it the message
   over SMTP, encrypted with TLS.
3. Your provider's server looks up the MX records for the recipient's domain in DNS.
4. It connects to the highest-priority MX host on port 25 and relays the message over SMTP. Most
   servers upgrade that connection to TLS with `STARTTLS`, but by default they'll fall back to
   plain text if the other side doesn't offer it.
5. The receiving server runs its checks (SPF, DKIM, DMARC, spam filters), then delivers the
   message to the mailbox.
6. The recipient's app reads it from their server with IMAP (or the older POP3), or through the
   provider's own web or mobile app.

Each server that handles the message adds a `Received:` header at the top, so reading those
headers from the bottom up retraces the route.

## Ports

| Port | Protocol | Used for |
| --- | --- | --- |
| 25 | SMTP | Server-to-server relay. Home networks and most clouds block it outbound. |
| 587 | SMTP submission with STARTTLS | Your app sending mail, after it signs in |
| 465 | SMTP submission over TLS | The same, with TLS from the first byte |
| 993 | IMAP over TLS | Your app reading mail |
| 995 | POP3 over TLS | Downloading mail, then usually deleting it from the server |

## Two senders

SMTP carries the sender twice. The envelope sender (`MAIL FROM`) is for servers: bounces go there.
The `From:` header is part of the message and is what people see. Nothing in SMTP itself requires
them to match, or to be true. A newsletter service legitimately sends with its own envelope sender
and your `From:` address; a phisher uses the same freedom to put your bank's name in `From:`.

SPF checks the envelope sender's domain. DKIM checks a signature from whatever domain signed the
message. DMARC is the record that asks for one of those to line up with the `From:` domain, which
is the only one people see. [Email security](/reference/email/security/) covers all three.

## The DNS records for mail

| Record | Lives at | What it says |
| --- | --- | --- |
| MX | `example.com` | Which servers accept mail for the domain |
| SPF (TXT) | `example.com` | Which servers may send with this domain as the envelope sender |
| DKIM (TXT) | `<selector>._domainkey.example.com` | The public key that checks this domain's signatures |
| DMARC (TXT) | `_dmarc.example.com` | What to do with mail that fails, and where to send reports |
| MTA-STS (TXT, plus a file over HTTPS) | `_mta-sts.example.com` | That senders must use TLS when they deliver here |
| TLS-RPT (TXT) | `_smtp._tls.example.com` | Where to send reports about TLS failures |

A domain with no MX record still gets mail delivered to its A record, an old fallback. A domain
that should never receive mail says so with a null MX (`0 .`).

## Commands and records

Look up a domain's mail records. On Linux or macOS:

```sh
dig +short MX example.com
dig +short TXT example.com                     # SPF is one of these
dig +short TXT _dmarc.example.com
dig +short TXT selector1._domainkey.example.com
```

In PowerShell on Windows:

```powershell
Resolve-DnsName example.com -Type MX
Resolve-DnsName example.com -Type TXT
Resolve-DnsName _dmarc.example.com -Type TXT
Resolve-DnsName selector1._domainkey.example.com -Type TXT
```

You can't list a domain's DKIM selectors from DNS. Find one in the `DKIM-Signature:` header of a
message the domain sent: it's the `s=` value, and `d=` is the signing domain.

Check that a mail server offers TLS:

```sh
openssl s_client -starttls smtp -connect mx.example.com:25 -crlf -quiet
```

A typical small-domain setup, with a provider that hosts the mailboxes:

```text
example.com.                 MX   10 mx1.mail-provider.example.
example.com.                 MX   20 mx2.mail-provider.example.
example.com.                 TXT  "v=spf1 include:_spf.mail-provider.example -all"
sel1._domainkey.example.com. TXT  "v=DKIM1; k=rsa; p=MIIBIjANBgkq..."
_dmarc.example.com.          TXT  "v=DMARC1; p=none; rua=mailto:dmarc-reports@example.com"
```

## Reading headers

In most mail apps, "Show original" or "View source" shows the raw message. The lines worth reading:

- `Authentication-Results:` is the receiving server's verdict on SPF, DKIM and DMARC, with the
  domain each one checked.
- `Received:` lines, read from the bottom up, show each hop and whether it used TLS.
- `Return-Path:` is the envelope sender.
- `DKIM-Signature:` names the signing domain (`d=`) and selector (`s=`).

## Common mistakes

- **Two SPF records.** A domain can have only one TXT record starting with `v=spf1`. Two of them
  make SPF fail for every message.
- **Forgetting a sender.** The newsletter tool, the invoicing app and the website's contact form
  all send as your domain. Each needs to be in SPF or sign with DKIM before you tighten DMARC.
- **Domains that never send.** A parked domain without records is free to spoof. Give it the
  "no mail" records in [Email security](/reference/email/security/#domains-that-send-no-mail).
- **Trusting the From line.** It's a field the sender typed. The `Authentication-Results:`
  header is the part a server checked.

## How AI changes this

Phishing used to give itself away with clumsy writing. Language models write fluent, personal
messages in any language, at any volume, so the writing no longer tells you much. What still
works is the plumbing on this page: whether the sending domain passed DMARC, and whether the
link goes where it says. On the receiving side, the big providers already filter with machine
learning models, and AI assistants now read, summarize and draft mail, which makes an inbox a
place where a hostile message can try to give instructions to the assistant reading it. More in
[AI](/reference/ai/).
