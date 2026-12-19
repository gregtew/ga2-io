import { publicKey } from '../lib/pgp';

// /pgp.asc: my OpenPGP public key, built only when src/pgp/public-key.asc exists.
export function getStaticPaths() {
  return publicKey ? [{ params: { file: 'pgp' } }] : [];
}

export function GET() {
  return new Response(publicKey!.armored, {
    headers: { 'Content-Type': 'application/pgp-keys; charset=utf-8' },
  });
}
