// Minimal static server for dist/ used by CI checks. It sends the same
// Content-Security-Policy headers as public/.htaccess,
// so a CSP violation fails tests here before it reaches production.
import { createServer } from 'node:http';
import { readFile } from 'node:fs/promises';
import { extname, join, normalize } from 'node:path';

const root = new URL('../dist/', import.meta.url).pathname;
const types = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css',
  '.js': 'text/javascript',
  '.json': 'application/json',
  '.svg': 'image/svg+xml',
  '.png': 'image/png',
  '.xml': 'application/xml',
  '.txt': 'text/plain; charset=utf-8',
  '.asc': 'application/pgp-keys; charset=utf-8',
  '.wasm': 'application/wasm',
};

const htaccess = await readFile(new URL('../public/.htaccess', import.meta.url), 'utf8');
const csp = htaccess.match(/Content-Security-Policy "([^"]+)"/)[1];

export function serve(port = 4321) {
  const server = createServer(async (req, res) => {
    const url = new URL(req.url, 'http://localhost');
    const path = normalize(decodeURIComponent(url.pathname));
    let file = join(root, path);
    if (!file.startsWith(root)) return res.writeHead(400).end();
    try {
      // Read first and fall back to index.html on a directory, rather than
      // checking with stat() and then reading (a check-then-use race).
      let body;
      try {
        body = await readFile(file);
      } catch (err) {
        if (err.code !== 'EISDIR') throw err;
        file = join(file, 'index.html');
        body = await readFile(file);
      }
      res.writeHead(200, {
        'Content-Type': types[extname(file)] ?? 'application/octet-stream',
        'Content-Security-Policy': csp,
      });
      res.end(body);
    } catch {
      res.writeHead(404, { 'Content-Type': types['.html'], 'Content-Security-Policy': csp });
      res.end(await readFile(join(root, '404.html')));
    }
  });
  return new Promise((resolve) => server.listen(port, () => resolve(server)));
}

if (import.meta.url === `file://${process.argv[1]}`) {
  const port = Number(process.env.PORT ?? 4321);
  await serve(port);
  console.log(`Serving dist/ on http://localhost:${port}`);
}
