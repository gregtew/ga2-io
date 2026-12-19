import { publicKey, wkdEntries } from '../../../lib/pgp';
import { SITE } from '../../../site';

// Web Key Directory, direct method: an empty policy file says this domain runs
// WKD, and hu/<hash> holds the binary key for each ga2.io address on it.
// public/.well-known/openpgpkey/.htaccess sets the content type and CORS.
export function getStaticPaths() {
  const hashes = wkdEntries(new URL(SITE.url).hostname);
  if (hashes.length === 0) return [];
  return [{ params: { path: 'policy' } }, ...hashes.map((h) => ({ params: { path: `hu/${h}` } }))];
}

export function GET({ params }: { params: { path: string } }) {
  const body = params.path === 'policy' ? new Uint8Array() : publicKey!.binary;
  return new Response(body, { headers: { 'Content-Type': 'application/octet-stream' } });
}
