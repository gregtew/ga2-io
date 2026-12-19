import type { APIContext } from 'astro';
import { SITE } from '../../site';
import { encryptedEmail } from '../../lib/pgp';

// RFC 9116. Regenerated on every build so Expires never goes stale while the
// site is being deployed; it must stay under a year ahead.
export function GET(context: APIContext) {
  const expires = new Date(Date.now() + 180 * 24 * 60 * 60 * 1000);
  expires.setUTCHours(0, 0, 0, 0);
  const policy = new URL('/security/disclosure/', context.site).href;
  const body = [
    `Contact: ${SITE.securityReport}`,
    ...(encryptedEmail
      ? [`Contact: mailto:${encryptedEmail}`, `Encryption: ${new URL('/pgp.asc', context.site).href}`]
      : []),
    `Expires: ${expires.toISOString()}`,
    `Policy: ${policy}`,
    'Preferred-Languages: en',
    `Canonical: ${new URL('/.well-known/security.txt', context.site).href}`,
    '',
  ].join('\n');
  return new Response(body, { headers: { 'Content-Type': 'text/plain; charset=utf-8' } });
}
