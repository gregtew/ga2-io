// Accessibility and CSP check for every built page.
// Runs axe-core (WCAG 2.2 A/AA rules) in light and dark themes and fails on
// any violation, CSP report or console error. Run after `npm run build`.
import { chromium } from 'playwright';
import { AxeBuilder } from '@axe-core/playwright';
import { readFile } from 'node:fs/promises';
import { serve } from './serve.mjs';

const port = 4322;
const server = await serve(port);
const base = `http://localhost:${port}`;

const sitemap = await readFile(new URL('../dist/sitemap-0.xml', import.meta.url), 'utf8');
const paths = [...sitemap.matchAll(/<loc>https:\/\/ga2\.io([^<]*)<\/loc>/g)].map((m) => m[1]);
paths.push('/404.html');

const browser = await chromium.launch(
  process.env.CHROMIUM_PATH ? { executablePath: process.env.CHROMIUM_PATH } : {},
);
let failures = 0;

for (const scheme of ['light', 'dark']) {
  const context = await browser.newContext({ colorScheme: scheme });
  for (const path of paths) {
    const page = await context.newPage();
    const problems = [];
    page.on('console', (msg) => {
      if (msg.type() === 'error') problems.push(`console: ${msg.text()}`);
    });
    page.on('pageerror', (err) => problems.push(`pageerror: ${err.message}`));
    await page.goto(base + path, { waitUntil: 'networkidle' });

    const { violations } = await new AxeBuilder({ page })
      .withTags(['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa'])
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
if (failures) {
  console.error(`\n${failures} problem(s) found.`);
  process.exit(1);
}
console.log('\nAll pages pass.');
