import { createHash } from 'node:crypto';
import { SITE } from '../site';

// The OpenPGP public key people use to send me encrypted email. Export it with
// `gpg --armor --export <fingerprint>` and save it as src/pgp/public-key.asc.
// While that file is missing, the site publishes no key and every page that
// would mention one leaves it out.
//
// Everything else comes from the key itself, so the fingerprint, address and
// WKD path on the site can't drift from the file: this reads the packets, and
// the build fails on a private key or on a file it can't parse.

const files = import.meta.glob<string>('../pgp/public-key.asc', {
  eager: true,
  query: '?raw',
  import: 'default',
});

export interface PublicKey {
  /** The armored key, served as /pgp.asc. */
  armored: string;
  /** The same key as binary packets, served by WKD. */
  binary: Uint8Array;
  /** Uppercase hex, no spaces. */
  fingerprint: string;
  /** Email addresses from the key's user IDs, lowercase. */
  emails: string[];
}

function dearmor(text: string): Uint8Array {
  if (/PRIVATE KEY BLOCK/.test(text)) {
    throw new Error('src/pgp/public-key.asc holds a PRIVATE key. Delete it now and export with `gpg --armor --export`.');
  }
  const m = text.match(/-----BEGIN PGP PUBLIC KEY BLOCK-----\r?\n([\s\S]*?)-----END PGP PUBLIC KEY BLOCK-----/);
  if (!m) throw new Error('src/pgp/public-key.asc is not an armored OpenPGP public key.');
  const lines = m[1].split(/\r?\n/);
  // Armor headers (such as "Comment: ...") end at the first blank line.
  const blank = lines.findIndex((l) => l.trim() === '');
  const hasHeaders = blank !== -1 && lines.slice(0, blank).every((l) => l.includes(': '));
  const body = hasHeaders ? lines.slice(blank + 1) : lines;
  const b64 = body.filter((l) => l.trim() && !l.startsWith('=')).join('');
  return new Uint8Array(Buffer.from(b64, 'base64'));
}

interface Packet {
  tag: number;
  body: Uint8Array;
}

function packets(data: Uint8Array): Packet[] {
  const out: Packet[] = [];
  let i = 0;
  while (i < data.length) {
    const h = data[i++];
    if (!(h & 0x80)) throw new Error('src/pgp/public-key.asc: bad packet header.');
    let tag: number;
    let len: number;
    if (h & 0x40) {
      tag = h & 0x3f;
      const o = data[i++];
      if (o < 192) len = o;
      else if (o < 224) len = ((o - 192) << 8) + data[i++] + 192;
      else if (o === 255) {
        len = ((data[i] << 24) | (data[i + 1] << 16) | (data[i + 2] << 8) | data[i + 3]) >>> 0;
        i += 4;
      } else throw new Error('src/pgp/public-key.asc: partial-length packets are not expected in a key.');
    } else {
      tag = (h >> 2) & 0x0f;
      const type = h & 0x03;
      if (type === 3) throw new Error('src/pgp/public-key.asc: indeterminate-length packet.');
      const n = [1, 2, 4][type];
      len = 0;
      for (let k = 0; k < n; k++) len = len * 256 + data[i++];
    }
    if (i + len > data.length) throw new Error('src/pgp/public-key.asc is truncated.');
    out.push({ tag, body: data.subarray(i, i + len) });
    i += len;
  }
  return out;
}

function fingerprintOf(body: Uint8Array): string {
  const v = body[0];
  if (v === 4) {
    const head = Uint8Array.of(0x99, body.length >> 8, body.length & 0xff);
    return createHash('sha1').update(head).update(body).digest('hex').toUpperCase();
  }
  if (v === 6) {
    const n = body.length;
    const head = Uint8Array.of(0x9b, n >>> 24, (n >> 16) & 0xff, (n >> 8) & 0xff, n & 0xff);
    return createHash('sha256').update(head).update(body).digest('hex').toUpperCase();
  }
  throw new Error(`src/pgp/public-key.asc: version ${v} keys are not supported.`);
}

function parse(armored: string): PublicKey {
  const binary = dearmor(armored);
  const all = packets(binary);
  // Tags 5 and 7 are secret-key packets. Never publish them.
  if (all.some((p) => p.tag === 5 || p.tag === 7)) {
    throw new Error('src/pgp/public-key.asc holds secret key material. Delete it now.');
  }
  const primary = all[0];
  if (primary?.tag !== 6) throw new Error('src/pgp/public-key.asc must start with a public key packet.');
  const emails = all
    .filter((p) => p.tag === 13)
    .map((p) => new TextDecoder().decode(p.body).match(/<([^<>\s]+@[^<>\s]+)>/)?.[1].toLowerCase())
    .filter((e): e is string => Boolean(e));
  if (emails.length === 0) throw new Error('src/pgp/public-key.asc has no user ID with an email address.');
  return { armored: armored.trim() + '\n', binary, fingerprint: fingerprintOf(primary.body), emails };
}

const source = Object.values(files)[0];
export const publicKey: PublicKey | null = source ? parse(source) : null;

/** The address to show for encrypted mail: a ga2.io one if the key has it. */
export const encryptedEmail =
  publicKey?.emails.find((e) => e.endsWith(`@${new URL(SITE.url).hostname}`)) ?? publicKey?.emails[0] ?? null;

/** "ABCD 1234 ..." in groups of four, the way gpg prints it. */
export function formatFingerprint(fp: string): string {
  return fp.match(/.{1,4}/g)!.join(' ');
}

// Web Key Directory (draft-koch-openpgp-webkey-service), direct method:
// https://<domain>/.well-known/openpgpkey/hu/<z-base-32 of SHA-1 of the
// lowercased local part>. Mail clients such as Thunderbird and GnuPG look the
// key up there from the address alone.
const ZB32 = 'ybndrfg8ejkmcpqxot1uwisza345h769';

function zbase32(bytes: Uint8Array): string {
  let out = '';
  let buf = 0;
  let bits = 0;
  for (const b of bytes) {
    buf = (buf << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += ZB32[(buf >> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += ZB32[(buf << (5 - bits)) & 31];
  return out;
}

export function wkdHash(localPart: string): string {
  return zbase32(createHash('sha1').update(localPart.toLowerCase()).digest());
}

/** WKD paths under /.well-known/openpgpkey/ for this site's own addresses. */
export function wkdEntries(domain: string): string[] {
  if (!publicKey) return [];
  return publicKey.emails
    .filter((e) => e.endsWith(`@${domain}`))
    .map((e) => wkdHash(e.slice(0, e.lastIndexOf('@'))));
}
