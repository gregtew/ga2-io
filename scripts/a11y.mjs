// Accessibility and CSP check for every built page.
// Runs axe-core (WCAG 2.2 A/AA rules plus best practices) in light and dark themes and fails on
// any violation, CSP report or console error. Run after `npm run build`.
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { spawn, spawnSync } from 'node:child_process';
import { serve } from './serve.mjs';

const port = 4322;
const server = await serve(port);
const base = `http://localhost:${port}`;

const sitemap = await readFile(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/ga2\.io([^<]*)<\/loc>/g)].map((m) => m[1]);
paths.push('/404.html');

// /search/ is PHP (as on DreamHost), so it is checked through PHP's built-in
// server. CI sets REQUIRE_PHP=1 so a missing PHP fails instead of skipping.
const phpPort = 4323;
const hasPhp = spawnSync('php', ['-v']).status === 0;
let php;
const searchChecks = [
  // [query, text the page must contain]
  ['astro', 'result'],
  ['disclosure policy', 'href="/security/disclosure/"'],
  ['zzzznotaword', 'Nothing matched'],
  ['<script>alert(1)</script>', '&lt;script&gt;'],
  ['"><img src=x onerror=alert(1)>', '&quot;&gt;&lt;img'],
];
if (hasPhp) {
  php = spawn('php', ['-S', `127.0.0.1:${phpPort}`, '-t', 'dist'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 500));
} else if (process.env.REQUIRE_PHP) {
  console.error('PHP is required to check /search/ but was not found.');
  process.exit(1);
} else {
  console.warn('! PHP not found: skipping /search/ checks.');
}

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
let failures = 0;

if (hasPhp) {
  for (const [q, expect] of searchChecks) {
    const res = await fetch(`http://127.0.0.1:${phpPort}/search/?q=${encodeURIComponent(q)}`);
    const html = await res.text();
    const ok = res.status === 200 && html.includes(expect) && !/<script(?![^>]*application\/ld\+json)/i.test(html) && !html.includes('<img src=x');
    if (!ok) failures++;
    console.log(`${ok ? '✓' : '✗'} search ${JSON.stringify(q)}${ok ? '' : ` (status ${res.status}, expected "${expect}")`}`);
  }
  // Also without php.ini (no mbstring), as on a fresh Windows PHP install.
  const bare = spawn('php', ['-n', '-S', `127.0.0.1:${phpPort + 1}`, '-t', 'dist'], { stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 500));
  const bareHtml = await (await fetch(`http://127.0.0.1:${phpPort + 1}/search/?q=security`)).text();
  bare.kill();
  const bareOk = /\d+ results? for/.test(bareHtml);
  if (!bareOk) failures++;
  console.log(`${bareOk ? '✓' : '✗'} search works without mbstring (php -n)`);
  paths.push(`http://127.0.0.1:${phpPort}/search/?q=astro`, `http://127.0.0.1:${phpPort}/search/`);
}

for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: scheme });
  for (const path of paths) {
    const page = await context.newPage();
    const problems = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
    });
    page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
    await page.goto(path.startsWith('http') ? path : base + path, { waitUntil: 'networkidle' });

    const { violations } = await new AxeBuilder({ page })
      // best-practice adds heading order, landmark and region rules beyond WCAG.
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'])
      .analyze();
    for (const v of violations) {
      problems.push(`axe ${v.id}: ${v.help} (${v.nodes.map((n) => n.target.join(' ')).join(', ')})`);
    }
    // The site runs no JavaScript: only JSON-LD data blocks are allowed.
    const scripts = await page.locator('script:not([type="application/ld+json"])').count();
    if (scripts) problems.push(`found ${scripts} executable <script> element(s)`);
    const h1s = await page.locator('h1').count();
    if (h1s !== 1) problems.push(`expected one h1, found ${h1s}`);

    if (problems.length) {
      failures += problems.length;
      console.log(`✗ [${scheme}] ${path}`);
      for (const p of problems) console.log(`    ${p}`);
    } else {
      console.log(`✓ [${scheme}] ${path}`);
    }
    await page.close();
  }
  await context.close();
}

await browser.close();
server.close();
php?.kill();
if (failures) {
  console.error(`\n${failures} problem(s) found.`);
  process.exit(1);
}
console.log('\nAll pages pass.');
